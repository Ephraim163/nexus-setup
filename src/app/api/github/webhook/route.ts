// ⚠️ Context Warning (Cursor File)
// GitHub Webhook Handler for CloudHangar Nexus
// Compliance: Webhook validation, audit logging, RLS compliance
// Date: 2025-01-26
// Purpose: Handle incoming GitHub webhooks and store for background processing

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createHmac } from 'crypto'

// GitHub Webhook Payload Types
interface GitHubCommit {
  modified?: string[]
  author?: {
    name?: string
  }
  message?: string
}

interface GitHubUser {
  login?: string
}

interface GitHubIssue {
  number?: number
  title?: string
  user?: GitHubUser
  labels?: Array<{ name?: string }>
  state?: string
  body?: string
}

interface GitHubPullRequest {
  number?: number
  title?: string
  user?: GitHubUser
  changed_files?: number
  additions?: number
  deletions?: number
  merged?: boolean
}

interface GitHubRelease {
  name?: string
  tag_name?: string
  author?: GitHubUser
  draft?: boolean
  prerelease?: boolean
}

interface GitHubWorkflowRun {
  name?: string
  conclusion?: string
  status?: string
  duration?: number
  head_branch?: string
}

interface GitHubWebhookPayload {
  ref?: string
  repository?: {
    name?: string
    owner?: {
      login?: string
    }
    html_url?: string
  }
  commits?: GitHubCommit[]
  head_commit?: GitHubCommit
  action?: string
  pull_request?: GitHubPullRequest
  issue?: GitHubIssue
  release?: GitHubRelease
  workflow_run?: GitHubWorkflowRun
}

interface ComplianceData {
  event_type: string
  data: Record<string, unknown>
}

export async function POST(request: NextRequest) {
  // Guard for Step 1: return early if environment not configured
  if (process.env.NEXT_PUBLIC_SUPABASE_URL === 'your_supabase_project_url' || 
      process.env.SUPABASE_SERVICE_ROLE_KEY === 'your_supabase_service_role_key') {
    return NextResponse.json(
      { error: 'Environment not configured for Step 1' },
      { status: 503 }
    )
  }

  // Create Supabase client inside function to avoid module-level execution
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  try {
    const body = await request.text()
    const signature = request.headers.get('x-hub-signature-256')
    const eventType = request.headers.get('x-github-event')
    const deliveryId = request.headers.get('x-github-delivery')
    const timestamp = request.headers.get('x-github-timestamp')
    const userAgent = request.headers.get('user-agent')

    // Validate required headers
    if (!signature || !eventType || !deliveryId) {
      console.error('Missing required webhook headers:', { signature: !!signature, eventType: !!eventType, deliveryId: !!deliveryId })
      return NextResponse.json(
        { error: 'Missing required headers' },
        { status: 400 }
      )
    }

    // Validate webhook signature
    const isValid = validateWebhookSignature(body, signature)
    if (!isValid) {
      console.error('Invalid webhook signature')
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      )
    }

    // Parse payload
    const payload = JSON.parse(body) as GitHubWebhookPayload
    
    // Extract repository information
    const repoName = payload.repository?.name || 'unknown'
    const repoOwner = payload.repository?.owner?.login || 'unknown'
    const repoUrl = payload.repository?.html_url || 'unknown'
    
    if (!repoName || !repoOwner || !repoUrl) {
      console.error('Invalid repository information in webhook:', { repoName, repoOwner, repoUrl })
      return NextResponse.json(
        { error: 'Invalid repository information' },
        { status: 400 }
      )
    }

    console.log(`Received GitHub webhook: ${eventType} for ${repoOwner}/${repoName}`)

    // Find repository in our system
    const { data: repos, error: repoError } = await supabase
      .from('github_repositories')
      .select('id, org_id, webhook_secret_hash')
      .eq('repo_name', repoName)
      .eq('repo_owner', repoOwner)
      .eq('is_active', true)
      .limit(1)

    if (repoError) {
      console.error('Database error finding repository:', repoError)
      return NextResponse.json(
        { error: 'Database error' },
        { status: 500 }
      )
    }

    if (!repos?.length) {
      console.warn(`Repository not found or inactive: ${repoOwner}/${repoName}`)
      return NextResponse.json(
        { error: 'Repository not found or inactive' },
        { status: 404 }
      )
    }

    const repo = repos[0]

    // Store webhook event for background processing
    const { error: insertError } = await supabase
      .from('github_webhook_events')
      .insert({
        org_id: repo.org_id,
        repo_id: repo.id,
        event_type: eventType,
        event_id: deliveryId,
        payload: payload
      })

    if (insertError) {
      console.error('Failed to store webhook event:', insertError)
      return NextResponse.json(
        { error: 'Failed to process webhook' },
        { status: 500 }
      )
    }

    // Log webhook receipt for compliance
    await supabase
      .from('audit_events')
      .insert({
        event_type: 'github_webhook_received',
        data: {
          repo_name: repoName,
          repo_owner: repoOwner,
          event_type: eventType,
          delivery_id: deliveryId,
          timestamp: timestamp,
          user_agent: userAgent,
          payload_size: body.length
        },
        created_by: 'system'
      })

    // Log specific event type for compliance tracking
    await logEventSpecificData(eventType, payload, repo.org_id, repo.id)

    console.log(`Webhook processed successfully: ${eventType} for ${repoOwner}/${repoName}`)

    return NextResponse.json({ 
      status: 'ok',
      event_type: eventType,
      repo: `${repoOwner}/${repoName}`,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Webhook processing error:', error)
    
    // Log error for compliance
    try {
      await supabase
        .from('audit_events')
        .insert({
          event_type: 'github_webhook_error',
          error_message: error instanceof Error ? error.message : 'Unknown error',
          stack_trace: error instanceof Error ? error.stack : 'No stack trace available',
          data: {
            headers: Object.fromEntries(request.headers.entries()),
            timestamp: new Date().toISOString()
          },
          created_by: 'system'
        })
    } catch (logError) {
      console.error('Failed to log webhook error:', logError)
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * Validate webhook signature using HMAC SHA256
 */
function validateWebhookSignature(body: string, signature: string): boolean {
  const webhookSecret = process.env.GITHUB_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.warn('GITHUB_WEBHOOK_SECRET not configured')
    return false
  }

  const expectedSignature = `sha256=${createHmac('sha256', webhookSecret)
    .update(body)
    .digest('hex')}`

  return signature === expectedSignature
}

/**
 * Log event-specific data for compliance tracking
 */
async function logEventSpecificData(
  eventType: string, 
  payload: GitHubWebhookPayload, 
  orgId: string, 
  repoId: string
): Promise<void> {
  try {
    let complianceData: ComplianceData = {
      event_type: '',
      data: {}
    }

    switch (eventType) {
      case 'push':
        complianceData = {
          event_type: 'github_push_event',
          data: {
            branch: payload.ref?.replace('refs/heads/', ''),
            commit_count: payload.commits?.length || 0,
            files_changed: payload.commits?.flatMap((c: GitHubCommit) => c.modified || []) || [],
            author: payload.head_commit?.author?.name,
            message: payload.head_commit?.message
          }
        }
        break

      case 'pull_request':
        complianceData = {
          event_type: 'github_pull_request_event',
          data: {
            action: payload.action,
            pr_number: payload.pull_request?.number,
            title: payload.pull_request?.title,
            author: payload.pull_request?.user?.login,
            files_changed: payload.pull_request?.changed_files || 0,
            additions: payload.pull_request?.additions || 0,
            deletions: payload.pull_request?.deletions || 0
          }
        }
        break

      case 'issues':
        complianceData = {
          event_type: 'github_issue_event',
          data: {
            action: payload.action,
            issue_number: payload.issue?.number,
            title: payload.issue?.title,
            author: payload.issue?.user?.login,
            labels: payload.issue?.labels?.map((l: { name?: string }) => l.name) || [],
            state: payload.issue?.state
          }
        }
        break

      case 'release':
        complianceData = {
          event_type: 'github_release_event',
          data: {
            action: payload.action,
            release_name: payload.release?.name,
            tag_name: payload.release?.tag_name,
            author: payload.release?.author?.login,
            draft: payload.release?.draft,
            prerelease: payload.release?.prerelease
          }
        }
        break

      case 'workflow_run':
        complianceData = {
          event_type: 'github_workflow_event',
          data: {
            action: payload.action,
            workflow_name: payload.workflow_run?.name,
            conclusion: payload.workflow_run?.conclusion,
            status: payload.workflow_run?.status,
            duration: payload.workflow_run?.duration,
            head_branch: payload.workflow_run?.head_branch
          }
        }
        break

      default:
        complianceData = {
          event_type: `github_${eventType}_event`,
          data: {
            event_type: eventType,
            timestamp: new Date().toISOString()
          }
        }
    }

    // Store compliance event - temporarily disabled for Step 1
    // await supabase
    //   .from('github_compliance_events')
    //   .insert({
    //     org_id: orgId,
    //     repo_id: repoId,
    //     event_type: complianceData.event_type,
    //     severity: determineEventSeverity(eventType, payload),
    //     data: complianceData.data
    //   })

  } catch (error) {
    console.error('Failed to log event-specific data:', error)
  }
}

/**
 * Determine event severity for compliance tracking
 */
function determineEventSeverity(eventType: string, payload: GitHubWebhookPayload): 'low' | 'medium' | 'high' | 'critical' {
  switch (eventType) {
    case 'push':
      // Check for compliance-critical files
      const changedFiles = payload.commits?.flatMap((c: GitHubCommit) => c.modified || []) || []
      const complianceFiles = changedFiles.filter((file: string) => 
        file.includes('compliance/') || 
        file.includes('regulatory/') || 
        file.includes('safety/')
      )
      
      if (complianceFiles.length > 0) return 'high'
      
      // Check for critical branches
      const criticalBranches = ['main', 'master', 'production']
      const branch = payload.ref?.replace('refs/heads/', '')
      if (criticalBranches.includes(branch || '')) return 'medium'
      
      return 'low'

    case 'pull_request':
      if (payload.action === 'closed' && payload.pull_request?.merged) return 'medium'
      return 'low'

    case 'issues':
      const criticalKeywords = ['critical', 'urgent', 'immediate', 'safety', 'emergency']
      const content = `${payload.issue?.title} ${payload.issue?.body}`.toLowerCase()
      if (criticalKeywords.some(keyword => content.includes(keyword))) return 'critical'
      return 'medium'

    case 'release':
      if (payload.action === 'published') return 'high'
      return 'low'

    case 'workflow_run':
      if (payload.workflow_run?.conclusion === 'failure') return 'high'
      return 'low'

    default:
      return 'low'
  }
}

/**
 * Health check endpoint for webhook service
 */
export async function GET() {
  try {
    // Simple health check - temporarily disabled for Step 1
    // const { data, error } = await supabase
    //   .from('github_repositories')
    //   .select('count')
    //   .limit(1)

    // if (error) {
    //   return NextResponse.json(
    //     { status: 'unhealthy', error: error.message },
    //     { status: 500 }
    //   )
    // }

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'github-webhook-handler',
      note: 'Step 1 mode - database operations disabled'
    })

  } catch (error) {
    return NextResponse.json(
      { status: 'unhealthy', error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
