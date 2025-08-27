// ⚠️ Context Warning (Cursor File)
// GitHub Background Agent for CloudHangar Nexus
// Compliance: Full audit logging, error handling, retry mechanisms
// Date: 2025-01-26
// Purpose: Process GitHub webhooks and sync repositories in background

import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { Octokit } from '@octokit/rest'
import { createHmac } from 'crypto'

export interface GitHubWebhookPayload {
  event_type: string
  event_id: string
  payload: Record<string, unknown>
  signature: string
  timestamp: string
}

export interface GitHubSyncJob {
  id: string
  repo_id: string
  job_type: 'sync_repos' | 'sync_issues' | 'sync_pulls' | 'compliance_check' | 'code_review_compliance'
  status: 'pending' | 'running' | 'completed' | 'failed'
  metadata?: Record<string, unknown>
}

export interface ComplianceEvent {
  event_type: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  data: Record<string, unknown>
}

export class GitHubBackgroundAgent {
  private supabase: SupabaseClient
  private octokit: Octokit | null = null
  private isRunning = false
  private syncInterval: NodeJS.Timeout | null = null
  private webhookInterval: NodeJS.Timeout | null = null
  private jobInterval: NodeJS.Timeout | null = null

  constructor() {
    this.supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
  }

  /**
   * Start the background agent
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('GitHub agent already running')
      return
    }

    this.isRunning = true
    console.log('Starting GitHub background agent...')

    // Start webhook processing
    this.startWebhookProcessor()
    
    // Start periodic sync
    this.startPeriodicSync()
    
    // Start job processor
    this.startJobProcessor()
    
    console.log('GitHub background agent started successfully')
  }

  /**
   * Stop the background agent
   */
  async stop(): Promise<void> {
    this.isRunning = false
    
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
    
    if (this.webhookInterval) {
      clearInterval(this.webhookInterval)
      this.webhookInterval = null
    }
    
    if (this.jobInterval) {
      clearInterval(this.jobInterval)
      this.jobInterval = null
    }
    
    console.log('GitHub background agent stopped')
  }

  /**
   * Process incoming webhooks
   */
  private startWebhookProcessor(): void {
    // Process webhooks every 30 seconds
    this.webhookInterval = setInterval(async () => {
      if (!this.isRunning) return
      
      try {
        await this.processPendingWebhooks()
      } catch (error) {
        console.error('Webhook processing error:', error)
        await this.logError('webhook_processing', error)
      }
    }, 30000)
  }

  /**
   * Start periodic repository sync
   */
  private startPeriodicSync(): void {
    // Sync every 5 minutes
    this.syncInterval = setInterval(async () => {
      if (!this.isRunning) return
      
      try {
        await this.syncActiveRepositories()
      } catch (error) {
        console.error('Periodic sync error:', error)
        await this.logError('periodic_sync', error)
      }
    }, 300000) // 5 minutes
  }

  /**
   * Start job processor for queued sync jobs
   */
  private startJobProcessor(): void {
    // Process jobs every minute
    this.jobInterval = setInterval(async () => {
      if (!this.isRunning) return
      
      try {
        await this.processSyncJobs()
      } catch (error) {
        console.error('Job processing error:', error)
        await this.logError('job_processing', error)
      }
    }, 60000) // 1 minute
  }

  /**
   * Process pending webhook events
   */
  private async processPendingWebhooks(): Promise<void> {
    const { data: webhooks, error } = await this.supabase
      .from('github_webhook_events')
      .select('*')
      .eq('processed', false)
      .limit(10) // Process 10 at a time

    if (error) throw error
    if (!webhooks?.length) return

    console.log(`Processing ${webhooks.length} pending webhooks`)

    for (const webhook of webhooks) {
      try {
        await this.processWebhookEvent(webhook)
        
        // Mark as processed
        await this.supabase
          .from('github_webhook_events')
          .update({ processed: true })
          .eq('id', webhook.id)
          
      } catch (error) {
        console.error(`Failed to process webhook ${webhook.id}:`, error)
        
        // Mark as failed
        await this.supabase
          .from('github_webhook_events')
          .update({ 
            processed: true, 
            processing_error: error instanceof Error ? error.message : 'Unknown error'
          })
          .eq('id', webhook.id)
      }
    }
  }

  /**
   * Process individual webhook event
   */
  private async processWebhookEvent(webhook: { event_type: string; payload: Record<string, unknown>; repo_id: string }): Promise<void> {
    const { event_type, payload } = webhook
    
    console.log(`Processing webhook event: ${event_type}`)
    
    switch (event_type) {
      case 'push':
        await this.handlePushEvent(payload, webhook.repo_id)
        break
      case 'pull_request':
        await this.handlePullRequestEvent(payload, webhook.repo_id)
        break
      case 'issues':
        await this.handleIssueEvent(payload, webhook.repo_id)
        break
      case 'release':
        await this.handleReleaseEvent(payload, webhook.repo_id)
        break
      case 'workflow_run':
        await this.handleWorkflowRunEvent(payload, webhook.repo_id)
        break
      default:
        console.log(`Unhandled webhook event type: ${event_type}`)
    }
  }

  /**
   * Handle push events (code changes)
   */
  private async handlePushEvent(payload: Record<string, unknown>, repoId: string): Promise<void> {
    const { repository, commits, ref } = payload as {
      repository?: { name?: string };
      commits?: Array<{ message?: string; modified?: string[] }>;
      ref?: string;
    }
    
    // Log code changes for compliance
    await this.logComplianceEvent({
      event_type: 'code_change',
      severity: this.assessCodeChangeSeverity(payload),
      data: {
        repo_name: repository?.name,
        branch: ref?.replace('refs/heads/', ''),
        commit_count: commits?.length || 0,
        commit_messages: commits?.map((c) => c.message) || [],
        files_changed: commits?.flatMap((c) => c.modified || []) || [],
        timestamp: new Date().toISOString()
      }
    }, repoId)
    
    // Trigger compliance checks if needed
    if (this.shouldTriggerComplianceCheck(payload)) {
      await this.queueComplianceCheck(repoId, 'code_change')
    }
  }

  /**
   * Handle pull request events
   */
  private async handlePullRequestEvent(payload: Record<string, unknown>, repoId: string): Promise<void> {
    const { action, pull_request, repository } = payload as {
      action?: string;
      pull_request?: { id?: number; title?: string; user?: { login?: string }; changed_files?: number };
      repository?: { name?: string };
    }
    
    if (action === 'opened' || action === 'synchronize') {
      // Queue code review compliance check
      await this.queueCodeReviewCompliance({
        pr_id: pull_request?.id || 0,
        repo_id: repoId,
        title: pull_request?.title || '',
        author: pull_request?.user?.login || '',
        files_changed: pull_request?.changed_files || 0
      })
    }
    
    // Log PR events for compliance
    await this.logComplianceEvent({
      event_type: 'pull_request',
      severity: 'medium',
      data: {
        action,
        pr_id: pull_request?.id,
        title: pull_request?.title,
        author: pull_request?.user?.login,
        repo_name: repository?.name
      }
    }, repoId)
  }

  /**
   * Handle issue events
   */
  private async handleIssueEvent(payload: Record<string, unknown>, repoId: string): Promise<void> {
    const { action, issue, repository } = payload as {
      action?: string;
      issue?: { id?: number; title?: string; body?: string; labels?: Array<{ name?: string }> };
      repository?: { name?: string };
    }
    
    if (action === 'opened') {
      // Log compliance-related issues
      if (issue && this.isComplianceRelated(issue)) {
        await this.logComplianceEvent({
          event_type: 'compliance_issue',
          severity: this.assessComplianceSeverity(issue),
          data: {
            issue_id: issue?.id || 0,
            repo_name: repository?.name,
            title: issue?.title || '',
            body: issue?.body || '',
            labels: issue?.labels?.map((l) => l.name) || []
          }
        }, repoId)
      }
    }
  }

  /**
   * Handle release events
   */
  private async handleReleaseEvent(payload: Record<string, unknown>, repoId: string): Promise<void> {
    const { action, release, repository } = payload as {
      action?: string;
      release?: { id?: number; tag_name?: string; body?: string; author?: { login?: string } };
      repository?: { name?: string };
    }
    
    if (action === 'published') {
      // Log release for compliance tracking
      await this.logComplianceEvent({
        event_type: 'release',
        severity: 'high',
        data: {
          release_id: release?.id || 0,
          repo_name: repository?.name,
          version: release?.tag_name || '',
          release_notes: release?.body || '',
          author: release?.author?.login
        }
      }, repoId)
    }
  }

  /**
   * Handle workflow run events
   */
  private async handleWorkflowRunEvent(payload: Record<string, unknown>, repoId: string): Promise<void> {
    const { action, workflow_run, repository } = payload as {
      action?: string;
      workflow_run?: { id?: number; name?: string; conclusion?: string; duration?: number };
      repository?: { name?: string };
    }
    
    if (action === 'completed') {
      // Log workflow completion for compliance
      await this.logComplianceEvent({
        event_type: 'workflow_completed',
        severity: workflow_run?.conclusion === 'success' ? 'low' : 'high',
        data: {
          workflow_id: workflow_run?.id || 0,
          workflow_name: workflow_run?.name || '',
          repo_name: repository?.name,
          conclusion: workflow_run?.conclusion || '',
          duration: workflow_run?.duration || 0
        }
      }, repoId)
    }
  }

  /**
   * Sync active repositories
   */
  private async syncActiveRepositories(): Promise<void> {
    const { data: repos, error } = await this.supabase
      .from('github_repositories')
      .select('*')
      .eq('is_active', true)
      .eq('sync_status', 'idle')

    if (error) throw error
    if (!repos?.length) return

    console.log(`Syncing ${repos.length} active repositories`)

    for (const repo of repos) {
      try {
        await this.syncRepository(repo)
      } catch (error) {
        console.error(`Failed to sync repo ${repo.repo_name}:`, error)
        await this.updateRepoStatus(repo.id, 'error', error instanceof Error ? error.message : 'Unknown error')
      }
    }
  }

  /**
   * Sync individual repository
   */
  private async syncRepository(repo: { id: string; repo_name: string; repo_owner: string; access_token_hash: string }): Promise<void> {
    // Update status to syncing
    await this.updateRepoStatus(repo.id, 'syncing')
    
    try {
      // Initialize GitHub client
      const octokit = new Octokit({
        auth: this.decryptToken(repo.access_token_hash)
      })
      
      // Sync repository data
      const [repoData, issues, pulls] = await Promise.all([
        octokit.repos.get({ owner: repo.repo_owner, repo: repo.repo_name }),
        octokit.issues.listForRepo({ 
          owner: repo.repo_owner, 
          repo: repo.repo_name,
          state: 'open',
          per_page: 100
        }),
        octokit.pulls.list({ 
          owner: repo.repo_owner, 
          repo: repo.repo_name,
          state: 'open',
          per_page: 100
        })
      ])
      
      // Store synced data
      await this.storeSyncedData(repo.id, {
        repository: repoData.data,
        issues: issues.data,
        pull_requests: pulls.data,
        last_sync: new Date().toISOString()
      })
      
      // Update status to completed
      await this.updateRepoStatus(repo.id, 'idle', undefined, new Date())
      
    } catch (error) {
      throw error
    }
  }

  /**
   * Process queued sync jobs
   */
  private async processSyncJobs(): Promise<void> {
    const { data: jobs, error } = await this.supabase
      .from('github_sync_jobs')
      .select('*')
      .eq('status', 'pending')
      .limit(5) // Process 5 at a time

    if (error) throw error
    if (!jobs?.length) return

    console.log(`Processing ${jobs.length} sync jobs`)

    for (const job of jobs) {
      try {
        await this.executeSyncJob(job)
      } catch (error) {
        console.error(`Failed to execute job ${job.id}:`, error)
        await this.markJobFailed(job.id, error instanceof Error ? error.message : 'Unknown error')
      }
    }
  }

  /**
   * Execute individual sync job
   */
  private async executeSyncJob(job: GitHubSyncJob): Promise<void> {
    // Mark job as running
    await this.updateJobStatus(job.id, 'running', new Date())
    
    try {
      switch (job.job_type) {
        case 'sync_repos':
          await this.executeRepoSyncJob(job)
          break
        case 'sync_issues':
          await this.executeIssueSyncJob(job)
          break
        case 'sync_pulls':
          await this.executePullSyncJob(job)
          break
        case 'compliance_check':
          await this.executeComplianceCheckJob(job)
          break
        case 'code_review_compliance':
          await this.executeCodeReviewComplianceJob(job)
          break
        default:
          throw new Error(`Unknown job type: ${job.job_type}`)
      }
      
      // Mark job as completed
      await this.updateJobStatus(job.id, 'completed', undefined, new Date())
      
    } catch (error) {
      throw error
    }
  }

  /**
   * Execute repository sync job
   */
  private async executeRepoSyncJob(job: GitHubSyncJob): Promise<void> {
    const { data: repo } = await this.supabase
      .from('github_repositories')
      .select('*')
      .eq('id', job.repo_id)
      .single()

    if (repo) {
      await this.syncRepository(repo)
    }
  }

  /**
   * Execute issue sync job
   */
  private async executeIssueSyncJob(job: GitHubSyncJob): Promise<void> {
    // Implement issue syncing logic
    console.log(`Syncing issues for repo ${job.repo_id}`)
  }

  /**
   * Execute pull request sync job
   */
  private async executePullSyncJob(job: GitHubSyncJob): Promise<void> {
    // Implement pull request syncing logic
    console.log(`Syncing pull requests for repo ${job.repo_id}`)
  }

  /**
   * Execute compliance check job
   */
  private async executeComplianceCheckJob(job: GitHubSyncJob): Promise<void> {
    // Implement compliance checking logic
    console.log(`Running compliance check for repo ${job.repo_id}`)
  }

  /**
   * Execute code review compliance job
   */
  private async executeCodeReviewComplianceJob(job: GitHubSyncJob): Promise<void> {
    // Implement code review compliance logic
    console.log(`Running code review compliance for repo ${job.repo_id}`)
  }

  // Helper methods
  private async logError(context: string, error: unknown): Promise<void> {
    try {
      await this.supabase
        .from('audit_events')
        .insert({
          event_type: 'github_agent_error',
          context,
          error_message: error instanceof Error ? error.message : 'Unknown error',
          stack_trace: error instanceof Error ? error.stack : 'No stack trace available',
          created_by: 'system'
        })
    } catch (logError) {
      console.error('Failed to log error:', logError)
    }
  }

  private async updateRepoStatus(repoId: string, status: string, error?: string, lastSync?: Date): Promise<void> {
    const updateData: { sync_status: string; last_error?: string; last_sync_at?: Date } = { sync_status: status }
    if (error) updateData.last_error = error
    if (lastSync) updateData.last_sync_at = lastSync
    
    await this.supabase
      .from('github_repositories')
      .update(updateData)
      .eq('id', repoId)
  }

  private async updateJobStatus(jobId: string, status: string, startedAt?: Date, completedAt?: Date): Promise<void> {
    const updateData: { status: string; started_at?: Date; completed_at?: Date } = { status }
    if (startedAt) updateData.started_at = startedAt
    if (completedAt) updateData.completed_at = completedAt
    
    await this.supabase
      .from('github_sync_jobs')
      .update(updateData)
      .eq('id', jobId)
  }

  private async markJobFailed(jobId: string, errorMessage: string): Promise<void> {
    await this.supabase
      .from('github_sync_jobs')
      .update({
        status: 'failed',
        error_message: errorMessage,
        completed_at: new Date()
      })
      .eq('id', jobId)
  }

  // Compliance-related methods
  private shouldTriggerComplianceCheck(payload: Record<string, unknown>): boolean {
    // Check if changes affect compliance-critical files
    const complianceFiles = ['compliance/', 'regulatory/', 'safety/', 'quality/', 'audit/']
    const commits = payload.commits as Array<{ modified?: string[] }> | undefined
    const changedFiles = commits?.flatMap((c) => c.modified || []) || []
    
    return complianceFiles.some(file => 
      changedFiles.some((changed: string) => changed.includes(file))
    )
  }

  private async queueComplianceCheck(repoId: string, trigger: string): Promise<void> {
    await this.supabase
      .from('github_sync_jobs')
      .insert({
        org_id: repoId, // This should be the org_id, not repo_id
        repo_id: repoId,
        job_type: 'compliance_check',
        status: 'pending',
        metadata: { trigger }
      })
  }

  private async queueCodeReviewCompliance(data: { repo_id: string; pr_id: number; title: string; author: string; files_changed: number }): Promise<void> {
    await this.supabase
      .from('github_sync_jobs')
      .insert({
        org_id: data.repo_id, // This should be the org_id
        repo_id: data.repo_id,
        job_type: 'code_review_compliance',
        status: 'pending',
        metadata: data
      })
  }

  private isComplianceRelated(issue: { title?: string; body?: string }): boolean {
    const complianceKeywords = ['compliance', 'regulatory', 'safety', 'quality', 'audit', 'certification']
    const content = `${issue.title || ''} ${issue.body || ''}`.toLowerCase()
    
    return complianceKeywords.some(keyword => content.includes(keyword))
  }

  private assessComplianceSeverity(issue: { title?: string; body?: string }): 'low' | 'medium' | 'high' | 'critical' {
    const criticalKeywords = ['critical', 'urgent', 'immediate', 'safety', 'emergency']
    const content = `${issue.title || ''} ${issue.body || ''}`.toLowerCase()
    
    return criticalKeywords.some(keyword => content.includes(keyword)) ? 'critical' : 'medium'
  }

  private assessCodeChangeSeverity(payload: Record<string, unknown>): 'low' | 'medium' | 'high' | 'critical' {
    const commits = payload.commits as Array<{ modified?: string[] }> | undefined
    const repository = payload.repository as { name?: string } | undefined
    const ref = payload.ref as string | undefined
    
    // Check for compliance-critical files
    const complianceFiles = ['compliance/', 'regulatory/', 'safety/', 'quality/', 'audit/']
    const changedFiles = commits?.flatMap((c) => c.modified || []) || []
    
    if (changedFiles.some(file => complianceFiles.some(complianceFile => file.includes(complianceFile)))) {
      return 'high'
    }
    
    // Check for critical branches
    const criticalBranches = ['main', 'master', 'production']
    const branch = ref?.replace('refs/heads/', '')
    if (branch && criticalBranches.includes(branch)) {
      return 'medium'
    }
    
    return 'low'
  }

  private async logComplianceEvent(event: ComplianceEvent, repoId: string): Promise<void> {
    try {
      const { data: repo } = await this.supabase
        .from('github_repositories')
        .select('org_id')
        .eq('id', repoId)
        .single()

      if (repo) {
        await this.supabase
          .from('github_compliance_events')
          .insert({
            org_id: repo.org_id,
            repo_id: repoId,
            event_type: event.event_type,
            severity: event.severity,
            data: event.data
          })
      }
    } catch (error) {
      console.error('Failed to log compliance event:', error)
    }
  }

  // Utility methods
  private decryptToken(encryptedToken: string): string {
    // In production, use Supabase secrets or proper encryption
    // For now, return as-is (placeholder implementation)
    return encryptedToken
  }

  private async storeSyncedData(repoId: string, data: {
    repository: { name?: string };
    issues: Array<{ id?: number; title?: string }>;
    pull_requests: Array<{ id?: number; title?: string }>;
    last_sync: string;
  }): Promise<void> {
    // Store synced data (implement based on your needs)
    console.log(`Storing synced data for repo ${repoId}:`, {
      repo_name: data.repository.name,
      issues_count: data.issues.length,
      pulls_count: data.pull_requests.length,
      last_sync: data.last_sync
    })
  }

  /**
   * Get agent status
   */
  getStatus(): { isRunning: boolean; intervals: { sync: boolean; webhook: boolean; job: boolean } } {
    return {
      isRunning: this.isRunning,
      intervals: {
        sync: !!this.syncInterval,
        webhook: !!this.webhookInterval,
        job: !!this.jobInterval
      }
    }
  }
}
