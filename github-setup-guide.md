# GitHub Integration Setup Guide for CloudHangar Nexus

## 🎯 Overview
This guide will help you set up GitHub integration for your aviation compliance platform, enabling:
- Automated compliance checks on code changes
- Integration with your development workflow
- Regulatory compliance tracking
- Audit trail management

## 🔑 Option 1: GitHub Personal Access Token (Recommended for Development)

### Step 1: Create Personal Access Token
1. Go to [GitHub Settings > Developer settings > Personal access tokens](https://github.com/settings/tokens)
2. Click "Generate new token (classic)"
3. Give it a name: `CloudHangar Nexus Integration`
4. Set expiration: Choose based on your needs (90 days recommended)
5. Select scopes:
   - ✅ `repo` (Full control of private repositories)
   - ✅ `workflow` (Update GitHub Action workflows)
   - ✅ `admin:org` (Full organization access)

### Step 2: Update Environment File
Add this to your `.env` file:
```bash
# GitHub Integration (Personal Access Token)
GITHUB_TOKEN=ghp_your_token_here
GITHUB_WEBHOOK_SECRET=your_webhook_secret_here
GITHUB_API_BASE_URL=https://api.github.com
```

## 🔐 Option 2: GitHub App (Recommended for Production)

### Step 1: Create GitHub App
1. Go to [GitHub Settings > Developer settings > GitHub Apps](https://github.com/settings/apps)
2. Click "New GitHub App"
3. Fill in the details:
   - **App name**: `CloudHangar Nexus`
   - **Description**: `Aviation Compliance Platform Integration`
   - **Homepage URL**: `https://your-domain.com`
   - **Webhook URL**: `https://your-domain.com/api/github/webhook`
   - **Webhook secret**: Generate a random string

### Step 2: Set Permissions
- **Repository permissions**:
  - Contents: Read & write
  - Metadata: Read-only
  - Pull requests: Read & write
  - Workflows: Read & write
- **Organization permissions**:
  - Members: Read-only
  - Administration: Read-only

### Step 3: Install the App
1. Click "Install App"
2. Choose repositories or install on all repositories
3. Note the App ID and Installation ID

### Step 4: Generate Private Key
1. Click "Generate private key"
2. Download the `.pem` file
3. Convert to base64 for environment variable

### Step 5: Update Environment File
```bash
# GitHub Integration (GitHub App)
GITHUB_APP_ID=your_app_id
GITHUB_INSTALLATION_ID=your_installation_id
GITHUB_PRIVATE_KEY=your_base64_private_key
GITHUB_WEBHOOK_SECRET=your_webhook_secret
```

## 🧪 Testing the Integration

### Test Personal Access Token
```bash
curl -H "Authorization: token YOUR_TOKEN" \
     https://api.github.com/user
```

### Test GitHub App
```bash
curl -H "Authorization: Bearer YOUR_JWT" \
     https://api.github.com/app/installations/YOUR_INSTALLATION_ID/access_tokens
```

## 🔧 Webhook Configuration

### Set up Webhook in Repository
1. Go to your repository settings
2. Click "Webhooks" > "Add webhook"
3. Set Payload URL: `https://your-domain.com/api/github/webhook`
4. Set Content type: `application/json`
5. Set Secret: Same as `GITHUB_WEBHOOK_SECRET`
6. Select events:
   - ✅ Push
   - ✅ Pull request
   - ✅ Issues
   - ✅ Workflow run

## 📊 Compliance Features Enabled

With GitHub integration, you'll have:
- **Automated Code Review**: Compliance checks on every PR
- **Audit Trails**: Complete history of code changes
- **Regulatory Reporting**: Automated compliance documentation
- **Quality Gates**: Prevent non-compliant code from merging
- **Integration Tracking**: Link code changes to compliance requirements

## 🚀 Next Steps

1. **Choose your integration method** (Token or App)
2. **Follow the setup steps** above
3. **Test the connection** using the test commands
4. **Configure webhooks** in your repositories
5. **Start using compliance features** in your development workflow

## 🆘 Troubleshooting

### Common Issues:
- **401 Unauthorized**: Check token permissions and expiration
- **403 Forbidden**: Verify repository access and installation
- **Webhook failures**: Check webhook URL and secret
- **Rate limiting**: GitHub has API rate limits (5000 requests/hour for authenticated users)

### Support:
- Check GitHub API status: https://www.githubstatus.com/
- Review GitHub API documentation: https://docs.github.com/en/rest
- Check CloudHangar Nexus logs for detailed error messages