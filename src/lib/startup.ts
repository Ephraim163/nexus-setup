// ⚠️ Context Warning (Cursor File)
// Startup Manager for CloudHangar Nexus
// Compliance: Service initialization, health monitoring, graceful shutdown
// Date: 2025-01-26
// Purpose: Initialize and manage background services including GitHub agent

import { GitHubAgentManager } from './github-agent-manager'

export interface ServiceStatus {
  githubAgent: {
    isRunning: boolean
    health: string
    restartAttempts: number
  }
  overall: {
    status: 'healthy' | 'degraded' | 'critical'
    services: string[]
    lastCheck: Date
  }
}

export class StartupManager {
  private static instance: StartupManager
  private githubManager: GitHubAgentManager | null = null
  private isInitialized = false
  private healthCheckInterval: NodeJS.Timeout | null = null
  private shutdownHandlers: (() => Promise<void>)[] = []

  private constructor() {}

  static getInstance(): StartupManager {
    if (!StartupManager.instance) {
      StartupManager.instance = new StartupManager()
    }
    return StartupManager.instance
  }

  /**
   * Initialize all background services
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('Startup manager already initialized')
      return
    }

    try {
      console.log('Initializing CloudHangar Nexus background services...')
      
      // Initialize GitHub agent manager
      await this.initializeGitHubAgent()
      
      // Register shutdown handlers
      this.registerShutdownHandlers()
      
      // Start health monitoring
      this.startHealthMonitoring()
      
      this.isInitialized = true
      console.log('Background services initialized successfully')
      
    } catch (error) {
      console.error('Failed to initialize background services:', error)
      throw error
    }
  }

  /**
   * Initialize GitHub agent manager
   */
  private async initializeGitHubAgent(): Promise<void> {
    try {
      console.log('Initializing GitHub agent manager...')
      
      this.githubManager = GitHubAgentManager.getInstance()
      await this.githubManager.start()
      
      console.log('GitHub agent manager initialized successfully')
      
    } catch (error) {
      console.error('Failed to initialize GitHub agent manager:', error)
      throw error
    }
  }

  /**
   * Register shutdown handlers for graceful shutdown
   */
  private registerShutdownHandlers(): void {
    // Handle process termination signals
    process.on('SIGTERM', () => this.gracefulShutdown('SIGTERM'))
    process.on('SIGINT', () => this.gracefulShutdown('SIGINT'))
    
    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('Uncaught exception:', error)
      this.emergencyShutdown()
    })
    
    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      console.error('Unhandled promise rejection:', reason, 'at:', promise)
      this.emergencyShutdown()
    })
  }

  /**
   * Start health monitoring for all services
   */
  private startHealthMonitoring(): void {
    this.healthCheckInterval = setInterval(async () => {
      await this.performHealthCheck()
    }, 120000) // Check every 2 minutes
  }

  /**
   * Perform health check for all services
   */
  private async performHealthCheck(): Promise<void> {
    try {
      const status = await this.getServiceStatus()
      
      if (status.overall.status === 'critical') {
        console.error('Critical health status detected:', status)
        await this.handleCriticalHealthStatus(status)
      } else if (status.overall.status === 'degraded') {
        console.warn('Degraded health status detected:', status)
      }
      
    } catch (error) {
      console.error('Health check failed:', error)
    }
  }

  /**
   * Handle critical health status
   */
  private async handleCriticalHealthStatus(status: ServiceStatus): Promise<void> {
    try {
      console.log('Attempting to recover from critical health status...')
      
      // Attempt to restart critical services
      if (status.githubAgent.health === 'critical') {
        console.log('Restarting GitHub agent manager...')
        await this.githubManager?.forceRestart()
      }
      
      // Log critical status for compliance
      await this.logCriticalHealthStatus(status)
      
    } catch (error) {
      console.error('Failed to recover from critical health status:', error)
      await this.emergencyShutdown()
    }
  }

  /**
   * Log critical health status for compliance
   */
  private async logCriticalHealthStatus(status: ServiceStatus): Promise<void> {
    try {
      // This would typically log to your audit system
      console.error('Critical health status logged for compliance:', {
        timestamp: new Date().toISOString(),
        status: status.overall.status,
        services: status.overall.services,
        githubAgent: status.githubAgent
      })
    } catch (error) {
      console.error('Failed to log critical health status:', error)
    }
  }

  /**
   * Graceful shutdown of all services
   */
  async gracefulShutdown(signal: string): Promise<void> {
    console.log(`Received ${signal}, initiating graceful shutdown...`)
    
    try {
      // Stop health monitoring
      if (this.healthCheckInterval) {
        clearInterval(this.healthCheckInterval)
        this.healthCheckInterval = null
      }
      
      // Execute shutdown handlers
      for (const handler of this.shutdownHandlers) {
        try {
          await handler()
        } catch (error) {
          console.error('Error in shutdown handler:', error)
        }
      }
      
      // Stop GitHub agent manager
      if (this.githubManager) {
        await this.githubManager.stop()
        this.githubManager = null
      }
      
      this.isInitialized = false
      console.log('Graceful shutdown completed')
      
      // Exit process
      process.exit(0)
      
    } catch (error) {
      console.error('Error during graceful shutdown:', error)
      process.exit(1)
    }
  }

  /**
   * Emergency shutdown for critical failures
   */
  async emergencyShutdown(): Promise<void> {
    console.log('EMERGENCY SHUTDOWN: Stopping all services immediately')
    
    try {
      // Stop health monitoring
      if (this.healthCheckInterval) {
        clearInterval(this.healthCheckInterval)
        this.healthCheckInterval = null
      }
      
      // Emergency stop GitHub agent manager
      if (this.githubManager) {
        await this.githubManager.emergencyShutdown()
        this.githubManager = null
      }
      
      this.isInitialized = false
      console.log('Emergency shutdown completed')
      
      // Exit process
      process.exit(1)
      
    } catch (error) {
      console.error('Error during emergency shutdown:', error)
      process.exit(1)
    }
  }

  /**
   * Get overall service status
   */
  async getServiceStatus(): Promise<ServiceStatus> {
    const githubStatus = this.githubManager?.getStatus() || {
      isRunning: false,
      restartAttempts: 0,
      health: 'critical'
    }
    
    const githubHealth = this.githubManager?.getHealthStatus() || {
      isRunning: false,
      restartAttempts: 0,
      health: 'critical',
      lastHealthCheck: new Date()
    }
    
    // Determine overall status
    let overallStatus: 'healthy' | 'degraded' | 'critical' = 'healthy'
    const services: string[] = []
    
    if (githubStatus.isRunning && githubHealth.health === 'healthy') {
      services.push('GitHub Agent: Healthy')
    } else if (githubHealth.health === 'degraded') {
      overallStatus = 'degraded'
      services.push('GitHub Agent: Degraded')
    } else {
      overallStatus = 'critical'
      services.push('GitHub Agent: Critical')
    }
    
    return {
      githubAgent: {
        isRunning: githubStatus.isRunning,
        health: githubHealth.health,
        restartAttempts: githubStatus.restartAttempts
      },
      overall: {
        status: overallStatus,
        services,
        lastCheck: new Date()
      }
    }
  }

  /**
   * Get detailed GitHub agent status
   */
  getGitHubAgentStatus() {
    return this.githubManager?.getStatus()
  }

  /**
   * Get GitHub agent health status
   */
  getGitHubAgentHealth() {
    return this.githubManager?.getHealthStatus()
  }

  /**
   * Get GitHub agent performance metrics
   */
  getGitHubAgentMetrics() {
    return this.githubManager?.getPerformanceMetrics()
  }

  /**
   * Force restart GitHub agent
   */
  async restartGitHubAgent(): Promise<void> {
    if (this.githubManager) {
      await this.githubManager.forceRestart()
    }
  }

  /**
   * Check if services are healthy
   */
  isHealthy(): boolean {
    return this.isInitialized && this.githubManager?.isHealthy() === true
  }

  /**
   * Add custom shutdown handler
   */
  addShutdownHandler(handler: () => Promise<void>): void {
    this.shutdownHandlers.push(handler)
  }

  /**
   * Remove shutdown handler
   */
  removeShutdownHandler(handler: () => Promise<void>): void {
    const index = this.shutdownHandlers.indexOf(handler)
    if (index > -1) {
      this.shutdownHandlers.splice(index, 1)
    }
  }
}

/**
 * Initialize background services (called from app startup)
 */
export async function initializeBackgroundServices(): Promise<void> {
  try {
    const startupManager = StartupManager.getInstance()
    await startupManager.initialize()
    
    console.log('Background services initialized successfully')
    
  } catch (error) {
    console.error('Failed to initialize background services:', error)
    throw error
  }
}

/**
 * Shutdown background services (called from app shutdown)
 */
export async function shutdownBackgroundServices(): Promise<void> {
  try {
    const startupManager = StartupManager.getInstance()
    await startupManager.gracefulShutdown('manual')
    
    console.log('Background services shut down successfully')
    
  } catch (error) {
    console.error('Error shutting down background services:', error)
    throw error
  }
}

/**
 * Get service status (for monitoring/health checks)
 */
export async function getServiceStatus(): Promise<ServiceStatus> {
  const startupManager = StartupManager.getInstance()
  return await startupManager.getServiceStatus()
}

/**
 * Check if services are healthy (for health check endpoints)
 */
export async function checkServicesHealth(): Promise<boolean> {
  const startupManager = StartupManager.getInstance()
  return startupManager.isHealthy()
}
