# GitHub Background Agent for CloudHangar Nexus

## 🎯 Overview

The GitHub Background Agent is a compliance-first background processing system that integrates GitHub repositories with CloudHangar Nexus. It provides real-time webhook processing, automated repository syncing, and compliance monitoring for aviation maintenance workflows.

## 🏗️ Architecture

### Core Components

1. **GitHubBackgroundAgent** - Main background processing engine
2. **GitHubAgentManager** - Process management and health monitoring
3. **StartupManager** - Service lifecycle management
4. **Webhook Handler** - API endpoint for GitHub webhooks
5. **Database Schema** - GitHub integration tables with RLS

### Processing Flow

```
GitHub Webhook → Webhook Handler → Database Storage → Background Agent → Compliance Events
     ↓                    ↓              ↓              ↓              ↓
  Signature         Validation      Audit Log      Processing      RLS Storage
  Validation       Rate Limiting   Compliance     Job Queue      Org Isolation
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install @octokit/rest
```

### 2. Environment Configuration

Create a `.env.local` file with:

```bash
# GitHub Integration
GITHUB_WEBHOOK_SECRET=your_webhook_secret_here
GITHUB_APP_ID=your_github_app_id
GITHUB_PRIVATE_KEY=your_github_private_key

# Supabase (required)
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 3. Database Setup

Run the migration to create GitHub integration tables:

```bash
# Execute the SQL migration
psql -h your_host -U your_user -d your_db -f 01_Core_Schema/migrations/2025-01-26_github_integration.sql
```

### 4. Initialize Services

In your application startup (e.g., `src/app/layout.tsx` or main entry point):

```typescript
import { initializeBackgroundServices } from '@/lib/startup'

// Initialize background services
await initializeBackgroundServices()
```

## ⚙️ Configuration

### GitHub App Setup

1. **Create GitHub App**:
   - Go to GitHub Settings → Developer settings → GitHub Apps
   - Create new app with required permissions:
     - Repository: Full control
     - Issues: Read & write
     - Pull requests: Read & write
     - Workflows: Read & write

2. **Configure Webhook**:
   - Set webhook URL: `https://your-domain.com/api/github/webhook`
   - Select events: `push`, `pull_request`, `issues`, `release`, `workflow_run`
   - Generate webhook secret and add to environment

3. **Install App**:
   - Install on repositories you want to monitor
   - Generate private key and add to environment

### Repository Registration

Add repositories to the system via the database:

```sql
INSERT INTO github_repositories (
  org_id,
  repo_name,
  repo_owner,
  repo_url,
  access_token_hash,
  webhook_secret_hash,
  created_by
) VALUES (
  'your-org-id',
  'nexus-aviation',
  'cloudhangar',
  'https://github.com/cloudhangar/nexus-aviation',
  'encrypted_access_token',
  'encrypted_webhook_secret',
  'your-user-id'
);
```

## 🔄 Background Processing

### Webhook Processing

- **Frequency**: Every 30 seconds
- **Batch Size**: 10 webhooks per cycle
- **Events Supported**:
  - `push` - Code changes and commits
  - `pull_request` - PR creation and updates
  - `issues` - Issue management
  - `release` - Release management
  - `workflow_run` - CI/CD workflow completion

### Repository Syncing

- **Frequency**: Every 5 minutes
- **Data Synced**:
  - Repository metadata
  - Open issues
  - Open pull requests
  - Workflow status

### Job Processing

- **Frequency**: Every minute
- **Job Types**:
  - `sync_repos` - Repository synchronization
  - `sync_issues` - Issue synchronization
  - `sync_pulls` - Pull request synchronization
  - `compliance_check` - Compliance validation
  - `code_review_compliance` - Code review compliance

## 🛡️ Compliance Features

### Automatic Compliance Detection

- **Code Changes**: Monitors files in `compliance/`, `regulatory/`, `safety/` directories
- **Critical Branches**: Tracks changes to `main`, `master`, `production` branches
- **Compliance Issues**: Identifies issues with compliance-related keywords
- **Workflow Failures**: Monitors CI/CD workflow completion status

### Audit Logging

- **Webhook Events**: All incoming webhooks logged with full payload
- **Processing Status**: Success/failure tracking for each event
- **Compliance Events**: Structured logging of compliance-related activities
- **Error Tracking**: Comprehensive error logging with stack traces

### RLS Compliance

- **Organization Isolation**: All data filtered by `org_id`
- **User Access Control**: Role-based access to GitHub data
- **Audit Trail**: Complete change history for compliance
- **Data Retention**: Immutable logs for regulatory requirements

## 📊 Monitoring & Health

### Health Checks

```typescript
import { getServiceStatus, checkServicesHealth } from '@/lib/startup'

// Get overall service status
const status = await getServiceStatus()
console.log('Service Status:', status.overall.status)

// Check if services are healthy
const isHealthy = await checkServicesHealth()
console.log('Services Healthy:', isHealthy)
```

### Performance Metrics

```typescript
import { StartupManager } from '@/lib/startup'

const manager = StartupManager.getInstance()
const metrics = manager.getGitHubAgentMetrics()

console.log('Health Score:', metrics.healthScore)
console.log('Uptime:', metrics.uptime)
console.log('Restart Count:', metrics.restartCount)
```

### Health Endpoints

- **Webhook Health**: `GET /api/github/webhook`
- **Service Status**: Use `getServiceStatus()` function
- **Agent Health**: Use `getGitHubAgentHealth()` function

## 🔧 Troubleshooting

### Common Issues

1. **Webhook Signature Validation Fails**:
   - Check `GITHUB_WEBHOOK_SECRET` environment variable
   - Verify webhook secret in GitHub app settings

2. **Repository Not Found**:
   - Ensure repository is registered in `github_repositories` table
   - Check repository is active (`is_active = true`)
   - Verify `repo_name` and `repo_owner` match GitHub

3. **Background Agent Not Running**:
   - Check service role key permissions
   - Verify database connectivity
   - Check application logs for startup errors

4. **Compliance Events Not Logging**:
   - Verify RLS policies are correctly configured
   - Check `org_id` relationships
   - Ensure audit tables exist and are accessible

### Debug Mode

Enable debug logging by setting environment variable:

```bash
DEBUG=github-agent:*
```

### Manual Restart

```typescript
import { StartupManager } from '@/lib/startup'

const manager = StartupManager.getInstance()
await manager.restartGitHubAgent()
```

## 📈 Performance Optimization

### Batch Processing

- **Webhooks**: Process 10 per cycle to avoid overwhelming
- **Repositories**: Sync 5 repositories per cycle
- **Jobs**: Execute 5 jobs per cycle

### Connection Pooling

- **Supabase**: Automatic connection pooling
- **GitHub API**: Rate limit aware processing
- **Database**: Optimized queries with proper indexing

### Memory Management

- **Event Cleanup**: Processed webhooks marked as completed
- **Job Cleanup**: Completed jobs retained for audit
- **Garbage Collection**: Automatic cleanup of old data

## 🔒 Security Considerations

### Webhook Security

- **Signature Validation**: HMAC SHA256 validation required
- **Rate Limiting**: Built-in protection against abuse
- **Payload Validation**: Comprehensive input validation

### Data Security

- **Token Encryption**: Access tokens encrypted at rest
- **RLS Policies**: Row-level security for all data
- **Audit Logging**: Complete access and change tracking

### Access Control

- **Organization Isolation**: No cross-tenant data access
- **Role-Based Access**: Admin-only repository management
- **Service Account**: Dedicated service role for background processing

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**: Secure storage of secrets
2. **Database**: Production Supabase instance
3. **Monitoring**: Health check endpoints and logging
4. **Scaling**: Horizontal scaling with multiple instances

### Health Monitoring

```typescript
// Health check endpoint
export async function GET() {
  const isHealthy = await checkServicesHealth()
  
  if (isHealthy) {
    return NextResponse.json({ status: 'healthy' })
  } else {
    return NextResponse.json({ status: 'unhealthy' }, { status: 503 })
  }
}
```

### Graceful Shutdown

```typescript
import { shutdownBackgroundServices } from '@/lib/startup'

// Handle shutdown signals
process.on('SIGTERM', async () => {
  await shutdownBackgroundServices()
  process.exit(0)
})
```

## 📚 API Reference

### Core Classes

- **GitHubBackgroundAgent**: Main background processing engine
- **GitHubAgentManager**: Process management and health monitoring
- **StartupManager**: Service lifecycle management

### Key Methods

- **start()**: Initialize and start background processing
- **stop()**: Gracefully stop background processing
- **getStatus()**: Get current service status
- **getHealthStatus()**: Get detailed health information
- **forceRestart()**: Force restart of background agent

### Event Types

- **webhook_received**: GitHub webhook received
- **webhook_processed**: Webhook successfully processed
- **webhook_error**: Webhook processing error
- **compliance_event**: Compliance-related event detected
- **sync_completed**: Repository sync completed
- **job_completed**: Background job completed

## 🤝 Contributing

### Development Guidelines

1. **Compliance First**: All changes must maintain compliance features
2. **Error Handling**: Comprehensive error handling and logging
3. **Testing**: Unit tests for all background processing logic
4. **Documentation**: Update this README for any changes

### Testing

```bash
# Run tests
npm test

# Test specific components
npm test -- github-background-agent
npm test -- github-agent-manager
```

## 📄 License

This GitHub Background Agent is part of CloudHangar Nexus and follows the same licensing terms.

---

**Built with ❤️ for CloudHangar Nexus - Audit-proof from day one** 🚁✨
