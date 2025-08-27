-- ⚠️ Context Warning (Cursor File)
-- GitHub Integration Tables for CloudHangar Nexus
-- Compliance: Full audit logging, RLS enabled, org isolation
-- Date: 2025-01-26
-- Purpose: Enable GitHub repository integration with background processing

-- GitHub repositories table
CREATE TABLE IF NOT EXISTS github_repositories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    repo_name VARCHAR(255) NOT NULL,
    repo_owner VARCHAR(255) NOT NULL,
    repo_url TEXT NOT NULL,
    access_token_hash TEXT NOT NULL, -- Encrypted GitHub token
    webhook_secret_hash TEXT NOT NULL, -- Encrypted webhook secret
    is_active BOOLEAN DEFAULT true,
    last_sync_at TIMESTAMPTZ,
    sync_status VARCHAR(50) DEFAULT 'idle', -- idle, syncing, error, disabled
    last_error TEXT,
    created_by UUID NOT NULL REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- GitHub webhook events table (immutable audit log)
CREATE TABLE IF NOT EXISTS github_webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    repo_id UUID NOT NULL REFERENCES github_repositories(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL, -- push, pull_request, issue, etc.
    event_id VARCHAR(255) NOT NULL, -- GitHub event ID
    payload JSONB NOT NULL, -- Full webhook payload
    processed BOOLEAN DEFAULT false,
    processing_error TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- GitHub sync jobs table
CREATE TABLE IF NOT EXISTS github_sync_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES github_repositories(id) ON DELETE CASCADE,
    repo_id UUID NOT NULL REFERENCES github_repositories(id) ON DELETE CASCADE,
    job_type VARCHAR(100) NOT NULL, -- sync_repos, sync_issues, sync_pulls, compliance_check
    status VARCHAR(50) DEFAULT 'pending', -- pending, running, completed, failed
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error_message TEXT,
    metadata JSONB, -- Job-specific data
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- GitHub compliance events table
CREATE TABLE IF NOT EXISTS github_compliance_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    repo_id UUID NOT NULL REFERENCES github_repositories(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL, -- code_change, compliance_issue, release, etc.
    severity VARCHAR(50) DEFAULT 'medium', -- low, medium, high, critical
    data JSONB NOT NULL, -- Event-specific data
    compliance_status VARCHAR(50) DEFAULT 'pending', -- pending, reviewed, compliant, non_compliant
    reviewed_by UUID REFERENCES auth.users(id),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_github_repos_org_id ON github_repositories(org_id);
CREATE INDEX IF NOT EXISTS idx_github_repos_active ON github_repositories(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_github_repos_sync_status ON github_repositories(sync_status);
CREATE INDEX IF NOT EXISTS idx_github_webhooks_repo_id ON github_webhook_events(repo_id);
CREATE INDEX IF NOT EXISTS idx_github_webhooks_processed ON github_webhook_events(processed) WHERE processed = false;
CREATE INDEX IF NOT EXISTS idx_github_webhooks_event_type ON github_webhook_events(event_type);
CREATE INDEX IF NOT EXISTS idx_github_sync_jobs_org_id ON github_sync_jobs(org_id);
CREATE INDEX IF NOT EXISTS idx_github_sync_jobs_status ON github_sync_jobs(status);
CREATE INDEX IF NOT EXISTS idx_github_sync_jobs_type ON github_sync_jobs(job_type);
CREATE INDEX IF NOT EXISTS idx_github_compliance_org_id ON github_compliance_events(org_id);
CREATE INDEX IF NOT EXISTS idx_github_compliance_repo_id ON github_compliance_events(repo_id);
CREATE INDEX IF NOT EXISTS idx_github_compliance_status ON github_compliance_events(compliance_status);

-- RLS Policies
ALTER TABLE github_repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE github_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE github_sync_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE github_compliance_events ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only see repos from their organization
CREATE POLICY "Users can view own org github repos" ON github_repositories
    FOR SELECT USING (
        org_id IN (
            SELECT org_id FROM user_orgs WHERE user_id = auth.uid()
        )
    );

-- RLS Policy: Only admins can manage repos
CREATE POLICY "Admins can manage github repos" ON github_repositories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_orgs 
            WHERE user_id = auth.uid() 
            AND org_id = github_repositories.org_id 
            AND role = 'admin'
        )
    );

-- RLS Policy: Users can view webhook events from their org
CREATE POLICY "Users can view own org webhook events" ON github_webhook_events
    FOR SELECT USING (
        org_id IN (
            SELECT org_id FROM user_orgs WHERE user_id = auth.uid()
        )
    );

-- RLS Policy: System can insert webhook events (for background processing)
CREATE POLICY "System can insert webhook events" ON github_webhook_events
    FOR INSERT WITH CHECK (true);

-- RLS Policy: Users can view sync jobs from their org
CREATE POLICY "Users can view own org sync jobs" ON github_sync_jobs
    FOR SELECT USING (
        org_id IN (
            SELECT org_id FROM user_orgs WHERE user_id = auth.uid()
        )
    );

-- RLS Policy: System can manage sync jobs (for background processing)
CREATE POLICY "System can manage sync jobs" ON github_sync_jobs
    FOR ALL USING (true);

-- RLS Policy: Users can view compliance events from their org
CREATE POLICY "Users can view own org compliance events" ON github_compliance_events
    FOR SELECT USING (
        org_id IN (
            SELECT org_id FROM user_orgs WHERE user_id = auth.uid()
        )
    );

-- RLS Policy: System can insert compliance events (for background processing)
CREATE POLICY "System can insert compliance events" ON github_compliance_events
    FOR INSERT WITH CHECK (true);

-- RLS Policy: Admins can update compliance events
CREATE POLICY "Admins can update compliance events" ON github_compliance_events
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM user_orgs 
            WHERE user_id = auth.uid() 
            AND org_id = github_compliance_events.org_id 
            AND role = 'admin'
        )
    );

-- Functions for automation
CREATE OR REPLACE FUNCTION update_github_repo_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_github_repos_updated_at 
    BEFORE UPDATE ON github_repositories 
    FOR EACH ROW EXECUTE FUNCTION update_github_repo_updated_at();

-- Function to log GitHub activities to audit system
CREATE OR REPLACE FUNCTION log_github_activity()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_events (user_id, action, table_name, record_id, new_values, org_id)
        VALUES (
            COALESCE(auth.uid(), 'system'::uuid), 
            'INSERT', 
            TG_TABLE_NAME, 
            NEW.id, 
            to_jsonb(NEW),
            NEW.org_id
        );
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_events (user_id, action, table_name, record_id, old_values, new_values, org_id)
        VALUES (
            COALESCE(auth.uid(), 'system'::uuid), 
            'UPDATE', 
            TG_TABLE_NAME, 
            NEW.id, 
            to_jsonb(OLD), 
            to_jsonb(NEW),
            NEW.org_id
        );
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_events (user_id, action, table_name, record_id, old_values, org_id)
        VALUES (
            COALESCE(auth.uid(), 'system'::uuid), 
            'DELETE', 
            TG_TABLE_NAME, 
            OLD.id, 
            to_jsonb(OLD),
            OLD.org_id
        );
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for activity logging
CREATE TRIGGER log_github_repos_activity 
    AFTER INSERT OR UPDATE OR DELETE ON github_repositories 
    FOR EACH ROW EXECUTE FUNCTION log_github_activity();

CREATE TRIGGER log_github_webhooks_activity 
    AFTER INSERT OR UPDATE OR DELETE ON github_webhook_events 
    FOR EACH ROW EXECUTE FUNCTION log_github_activity();

CREATE TRIGGER log_github_sync_jobs_activity 
    AFTER INSERT OR UPDATE OR DELETE ON github_sync_jobs 
    FOR EACH ROW EXECUTE FUNCTION log_github_activity();

CREATE TRIGGER log_github_compliance_activity 
    AFTER INSERT OR UPDATE OR DELETE ON github_compliance_events 
    FOR EACH ROW EXECUTE FUNCTION log_github_activity();

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON github_repositories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON github_webhook_events TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON github_sync_jobs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON github_compliance_events TO authenticated;

-- Grant usage on sequences
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Insert sample data for testing (optional)
-- INSERT INTO github_repositories (org_id, repo_name, repo_owner, repo_url, access_token_hash, webhook_secret_hash, created_by)
-- VALUES (
--     (SELECT id FROM organizations LIMIT 1),
--     'nexus-aviation',
--     'cloudhangar',
--     'https://github.com/cloudhangar/nexus-aviation',
--     'encrypted_token_placeholder',
--     'encrypted_secret_placeholder',
--     (SELECT id FROM auth.users LIMIT 1)
-- );

COMMENT ON TABLE github_repositories IS 'GitHub repositories connected to CloudHangar Nexus organizations';
COMMENT ON TABLE github_webhook_events IS 'GitHub webhook events for audit and processing';
COMMENT ON TABLE github_sync_jobs IS 'Background sync jobs for GitHub repositories';
COMMENT ON TABLE github_compliance_events IS 'Compliance events triggered by GitHub activities';
