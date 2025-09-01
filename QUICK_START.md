# NEXUS Aviation MRO Software - Quick Start Guide

## 🚀 Get Started in 5 Minutes

This guide will help you get the NEXUS Aviation MRO Software development environment up and running quickly.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js:** >= 18.0.0
- **npm:** >= 8.0.0
- **Docker:** >= 20.0.0
- **Docker Compose:** >= 2.0.0
- **Git:** Latest version

### Verify Installation

```bash
# Check Node.js version
node --version

# Check npm version
npm --version

# Check Docker version
docker --version

# Check Docker Compose version
docker-compose --version

# Check Git version
git --version
```

## 🏃‍♂️ Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/nexus-aviation/nexus-mro-platform.git
cd nexus-mro-platform
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install workspace dependencies
npm run install:all
```

### 3. Set Up Environment Variables

```bash
# Copy environment template
cp .env.example .env

# Edit the environment file with your configuration
nano .env
```

**Required Environment Variables:**

```env
# Database Configuration
DATABASE_URL=postgresql://nexus_user:nexus_password@localhost:5432/nexus_mro
REDIS_URL=redis://localhost:6379
ELASTICSEARCH_URL=http://localhost:9200

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# External Services
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=nexus-uploads

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-email-password

# Monitoring
SENTRY_DSN=your-sentry-dsn
```

### 4. Start Development Environment

#### Option A: Docker Compose (Recommended)

```bash
# Start all services
npm run docker:up

# Check service status
docker-compose ps

# View logs
docker-compose logs -f
```

#### Option B: Local Development

```bash
# Start backend services
npm run dev:backend

# In another terminal, start frontend
npm run dev:frontend
```

### 5. Access the Application

Once all services are running, you can access:

- **Web App:** http://localhost:3000
- **API Gateway:** http://localhost:3001
- **Admin Portal:** http://localhost:3002
- **Customer Portal:** http://localhost:3003
- **Grafana Dashboard:** http://localhost:3004
- **Kibana Logs:** http://localhost:5601
- **Jaeger Tracing:** http://localhost:16686

## 🗄️ Database Setup

### Initialize Database

```bash
# Run database migrations
npm run db:migrate

# Seed with sample data
npm run db:seed
```

### Database Access

- **PostgreSQL:** localhost:5432
  - Database: `nexus_mro`
  - Username: `nexus_user`
  - Password: `nexus_password`

- **Redis:** localhost:6379
- **Elasticsearch:** http://localhost:9200
- **MongoDB:** localhost:27017
- **Neo4j:** http://localhost:7474

## 🧪 Testing

### Run All Tests

```bash
# Run all tests
npm run test

# Run specific test suites
npm run test:unit
npm run test:integration
npm run test:e2e
npm run test:performance
npm run test:security
```

### Test Coverage

```bash
# Generate coverage report
npm run test:coverage

# View coverage in browser
open coverage/lcov-report/index.html
```

## 🔧 Development Workflow

### Code Quality

```bash
# Run linting
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Type checking
npm run typecheck
```

### Building

```bash
# Build all applications
npm run build

# Build specific applications
npm run build:backend
npm run build:frontend
npm run build:mobile
```

### Deployment

```bash
# Deploy to development
npm run deploy:dev

# Deploy to staging
npm run deploy:staging

# Deploy to production
npm run deploy:production
```

## 📱 Mobile Development

### iOS Development

```bash
# Install iOS dependencies
cd frontend/mobile-apps/technician-mobile
npm install

# Start iOS simulator
npm run ios
```

### Android Development

```bash
# Install Android dependencies
cd frontend/mobile-apps/technician-mobile
npm install

# Start Android emulator
npm run android
```

## 🔍 Monitoring & Debugging

### Application Monitoring

- **Grafana:** http://localhost:3004 (admin/nexus_password)
- **Prometheus:** http://localhost:9090
- **Kibana:** http://localhost:5601
- **Jaeger:** http://localhost:16686

### Debugging

```bash
# Debug backend
npm run debug:backend

# Debug frontend
npm run debug:frontend

# Debug mobile
npm run debug:mobile
```

## 🚀 Common Commands

### Development

```bash
# Start development environment
npm run dev

# Start specific services
npm run dev:backend
npm run dev:frontend
npm run dev:mobile

# Watch for changes
npm run watch
```

### Database

```bash
# Reset database
npm run db:reset

# Backup database
npm run db:backup

# Restore database
npm run db:restore

# Generate migration
npm run db:migration:generate

# Run migrations
npm run db:migrate
```

### Docker

```bash
# Build images
npm run docker:build

# Start services
npm run docker:up

# Stop services
npm run docker:down

# View logs
npm run docker:logs

# Clean up
npm run docker:clean
```

### Kubernetes

```bash
# Deploy to cluster
npm run k8s:deploy

# Remove deployment
npm run k8s:delete

# View pods
npm run k8s:pods

# View logs
npm run k8s:logs
```

## 🐛 Troubleshooting

### Common Issues

#### Port Already in Use

```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

#### Docker Issues

```bash
# Reset Docker
docker system prune -a

# Restart Docker daemon
sudo systemctl restart docker
```

#### Database Connection Issues

```bash
# Check database status
docker-compose ps postgres

# Restart database
docker-compose restart postgres

# Check logs
docker-compose logs postgres
```

#### Node Modules Issues

```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules
rm -rf node_modules

# Reinstall dependencies
npm install
```

### Getting Help

- **Documentation:** [docs/](docs/)
- **API Reference:** [docs/api/](docs/api/)
- **Technical Specs:** [docs/technical-specs/](docs/technical-specs/)
- **Issues:** [GitHub Issues](https://github.com/nexus-aviation/nexus-mro-platform/issues)

## 📚 Next Steps

1. **Read the Documentation:**
   - [Master Documentation](docs/master-documentation/NEXUS_MASTER_DOCUMENTATION.md)
   - [Technical Architecture](docs/technical-specs/TECHNICAL_ARCHITECTURE.md)
   - [API Documentation](docs/api/)

2. **Explore the Codebase:**
   - Backend services in `backend/services/`
   - Frontend applications in `frontend/`
   - Database schemas in `database/`

3. **Run the Tutorial:**
   - Follow the [User Guide](docs/user-guides/)
   - Complete the [Getting Started Tutorial](docs/user-guides/getting-started.md)

4. **Join the Community:**
   - [Contributing Guidelines](CONTRIBUTING.md)
   - [Code of Conduct](CODE_OF_CONDUCT.md)
   - [Discussion Forum](https://github.com/nexus-aviation/nexus-mro-platform/discussions)

## 🎯 Success!

You should now have a fully functional NEXUS Aviation MRO Software development environment running locally. You can:

- ✅ Access the web application
- ✅ Use the API endpoints
- ✅ View monitoring dashboards
- ✅ Run tests
- ✅ Develop new features

Welcome to the NEXUS Aviation MRO Software development team! 🚀

---

**Need Help?** Contact the development team at dev@nexus-aviation.com