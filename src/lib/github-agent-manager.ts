// ⚠️ Context Warning (Cursor File)
// GitHub Agent Manager for CloudHangar Nexus
// Compliance: Process management, health monitoring, error recovery
// Date: 2025-01-26
// Purpose: Manage GitHub background agent lifecycle and health

import { GitHubBackgroundAgent } from './github-background-agent'

export interface AgentHealthStatus {
  isRunning: boolean
  restartAttempts: number
  health: 'healthy' | 'degraded' | 'critical'
  lastHealthCheck: Date
  lastError?: string
}

export class GitHubAgentManager {
  private static instance: GitHubAgentManager
  private agent: GitHubBackgroundAgent | null = null
  private healthCheckInterval: NodeJS.Timeout | null = null
  private restartAttempts = 0
  private maxRestartAttempts = 5
  private healthStatus: AgentHealthStatus = {
    isRunning: false,
    restartAttempts: 0,
    health: 'healthy',
    lastHealthCheck: new Date()
  }

  private constructor() {}

  static getInstance(): GitHubAgentManager {
    if (!GitHubAgentManager.instance) {
      GitHubAgentManager.instance = new GitHubAgentManager()
    }
    return GitHubAgentManager.instance
  }

  /**
   * Start the GitHub agent manager
   */
  async start(): Promise<void> {
    try {
      console.log('Starting GitHub Agent Manager...')
      
      // Start the background agent
      this.agent = new GitHubBackgroundAgent()
      await this.agent.start()
      
      // Update health status
      this.healthStatus.isRunning = true
      this.healthStatus.health = 'healthy'
      this.healthStatus.lastHealthCheck = new Date()
      
      // Start health monitoring
      this.startHealthMonitoring()
      
      console.log('GitHub Agent Manager started successfully')
      
    } catch (error) {
      console.error('Failed to start GitHub Agent Manager:', error)
      this.healthStatus.health = 'critical'
      this.healthStatus.lastError = error instanceof Error ? error.message : 'Unknown error'
      throw error
    }
  }

  /**
   * Stop the GitHub agent manager
   */
  async stop(): Promise<void> {
    try {
      console.log('Stopping GitHub Agent Manager...')
      
      if (this.healthCheckInterval) {
        clearInterval(this.healthCheckInterval)
        this.healthCheckInterval = null
      }
      
      if (this.agent) {
        await this.agent.stop()
        this.agent = null
      }
      
      // Update health status
      this.healthStatus.isRunning = false
      this.healthStatus.health = 'healthy'
      this.healthStatus.lastHealthCheck = new Date()
      
      console.log('GitHub Agent Manager stopped successfully')
      
    } catch (error) {
      console.error('Error stopping GitHub Agent Manager:', error)
      throw error
    }
  }

  /**
   * Start health monitoring
   */
  private startHealthMonitoring(): void {
    this.healthCheckInterval = setInterval(async () => {
      await this.performHealthCheck()
    }, 60000) // Check every minute
  }

  /**
   * Perform health check
   */
  private async performHealthCheck(): Promise<void> {
    try {
      // Check if agent is running
      if (!this.agent) {
        console.warn('GitHub agent not running, attempting restart...')
        await this.restartAgent()
        return
      }

      // Check agent status
      const agentStatus = this.agent.getStatus()
      if (!agentStatus.isRunning) {
        console.warn('GitHub agent status shows not running, attempting restart...')
        await this.restartAgent()
        return
      }

      // Check database connectivity
      const isHealthy = await this.checkDatabaseHealth()
      if (!isHealthy) {
        console.warn('Database health check failed, restarting agent...')
        await this.restartAgent()
        return
      }

      // Check agent intervals
      const intervalsHealthy = this.checkAgentIntervals(agentStatus)
      if (!intervalsHealthy) {
        console.warn('Agent intervals unhealthy, restarting agent...')
        await this.restartAgent()
        return
      }

      // Reset restart attempts on successful health check
      this.restartAttempts = 0
      this.healthStatus.health = 'healthy'
      this.healthStatus.lastHealthCheck = new Date()
      this.healthStatus.lastError = undefined
      
    } catch (error) {
      console.error('Health check failed:', error)
      await this.handleHealthCheckFailure(error)
    }
  }

  /**
   * Check database health
   */
  private async checkDatabaseHealth(): Promise<boolean> {
    try {
      if (!this.agent) return false
      
      // Simple query to check database connectivity
      const { data, error } = await this.agent['supabase']
        .from('github_repositories')
        .select('count')
        .limit(1)
      
      return !error
    } catch (error) {
      console.error('Database health check error:', error)
      return false
    }
  }

  /**
   * Check if agent intervals are healthy
   */
  private checkAgentIntervals(agentStatus: { intervals: { sync: boolean; webhook: boolean; job: boolean } }): boolean {
    return agentStatus.intervals.sync && 
           agentStatus.intervals.webhook && 
           agentStatus.intervals.job
  }

  /**
   * Handle health check failure
   */
  private async handleHealthCheckFailure(error: unknown): Promise<void> {
    if (this.restartAttempts < this.maxRestartAttempts) {
      console.warn(`Health check failed, attempting restart ${this.restartAttempts + 1}/${this.maxRestartAttempts}`)
      this.healthStatus.health = 'degraded'
      this.healthStatus.lastError = error instanceof Error ? error.message : 'Unknown error'
      await this.restartAgent()
    } else {
      console.error('Max restart attempts reached, stopping agent manager')
      this.healthStatus.health = 'critical'
      this.healthStatus.lastError = error instanceof Error ? error.message : 'Unknown error'
      await this.stop()
      
      // Log critical failure for compliance
      await this.logCriticalFailure(error)
    }
  }

  /**
   * Restart the agent
   */
  private async restartAgent(): Promise<void> {
    try {
      if (this.agent) {
        await this.agent.stop()
      }
      
      this.agent = new GitHubBackgroundAgent()
      await this.agent.start()
      
      this.restartAttempts++
      this.healthStatus.isRunning = true
      this.healthStatus.lastHealthCheck = new Date()
      console.log(`GitHub agent restarted successfully (attempt ${this.restartAttempts})`)
      
    } catch (error) {
      console.error('Failed to restart GitHub agent:', error)
      this.restartAttempts++
      this.healthStatus.lastError = error instanceof Error ? error.message : 'Unknown error'
    }
  }

  /**
   * Log critical failure for compliance
   */
  private async logCriticalFailure(error: unknown): Promise<void> {
    try {
      if (this.agent) {
        await this.agent['supabase']
          .from('audit_events')
          .insert({
            event_type: 'github_agent_critical_failure',
            error_message: error instanceof Error ? error.message : 'Unknown error',
            stack_trace: error instanceof Error ? error.stack : 'No stack trace available',
            metadata: {
              restart_attempts: this.restartAttempts,
              max_attempts: this.maxRestartAttempts,
              health_status: this.healthStatus
            },
            created_by: 'system'
          })
      }
    } catch (logError) {
      console.error('Failed to log critical failure:', logError)
    }
  }

  /**
   * Get agent status
   */
  getStatus(): { isRunning: boolean; restartAttempts: number; health: string } {
    return {
      isRunning: this.healthStatus.isRunning,
      restartAttempts: this.restartAttempts,
      health: this.healthStatus.health
    }
  }

  /**
   * Get detailed health status
   */
  getHealthStatus(): AgentHealthStatus {
    return { ...this.healthStatus }
  }

  /**
   * Force restart the agent
   */
  async forceRestart(): Promise<void> {
    console.log('Force restarting GitHub agent...')
    this.restartAttempts = 0
    await this.restartAgent()
  }

  /**
   * Check if agent is healthy
   */
  isHealthy(): boolean {
    return this.healthStatus.health === 'healthy' && 
           this.healthStatus.isRunning &&
           this.restartAttempts < this.maxRestartAttempts
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(): {
    uptime: number
    restartCount: number
    healthScore: number
    lastError?: string
  } {
    const now = new Date()
    const uptime = this.healthStatus.lastHealthCheck 
      ? now.getTime() - this.healthStatus.lastHealthCheck.getTime()
      : 0

    const healthScore = this.calculateHealthScore()

    return {
      uptime,
      restartCount: this.restartAttempts,
      healthScore,
      lastError: this.healthStatus.lastError
    }
  }

  /**
   * Calculate health score (0-100)
   */
  private calculateHealthScore(): number {
    let score = 100

    // Deduct points for restart attempts
    score -= this.restartAttempts * 10

    // Deduct points for health status
    if (this.healthStatus.health === 'degraded') score -= 20
    if (this.healthStatus.health === 'critical') score -= 50

    // Deduct points for recent errors
    if (this.healthStatus.lastError) {
      const errorAge = Date.now() - this.healthStatus.lastHealthCheck.getTime()
      if (errorAge < 300000) score -= 30 // Error in last 5 minutes
      else if (errorAge < 900000) score -= 15 // Error in last 15 minutes
    }

    return Math.max(0, score)
  }

  /**
   * Get agent instance (for direct access if needed)
   */
  getAgent(): GitHubBackgroundAgent | null {
    return this.agent
  }

  /**
   * Update configuration (restart agent with new config)
   */
  async updateConfiguration(): Promise<void> {
    console.log('Updating GitHub agent configuration...')
    await this.restartAgent()
  }

  /**
   * Emergency shutdown
   */
  async emergencyShutdown(): Promise<void> {
    console.log('EMERGENCY SHUTDOWN: Stopping GitHub agent manager immediately')
    
    try {
      if (this.healthCheckInterval) {
        clearInterval(this.healthCheckInterval)
        this.healthCheckInterval = null
      }
      
      if (this.agent) {
        await this.agent.stop()
        this.agent = null
      }
      
      this.healthStatus.isRunning = false
      this.healthStatus.health = 'critical'
      this.healthStatus.lastError = 'Emergency shutdown initiated'
      
      console.log('Emergency shutdown completed')
      
    } catch (error) {
      console.error('Error during emergency shutdown:', error)
      throw error
    }
  }
}
