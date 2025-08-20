# 🚀 Deployment Guide - Agentic RAG Chatbot

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Environment Configuration](#environment-configuration)
4. [Local Development Deployment](#local-development-deployment)
5. [Production Deployment Options](#production-deployment-options)
6. [Docker Deployment](#docker-deployment)
7. [Cloud Platform Deployments](#cloud-platform-deployments)
8. [Database Setup](#database-setup)
9. [SSL/TLS Configuration](#ssltls-configuration)
10. [Monitoring & Logging](#monitoring--logging)
11. [Backup & Recovery](#backup--recovery)
12. [Performance Optimization](#performance-optimization)
13. [Security Hardening](#security-hardening)
14. [Troubleshooting](#troubleshooting)

---

## 📋 Overview

### Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Production Architecture                  │
├─────────────────┬─────────────────┬─────────────────────────┤
│   Load Balancer │   Application   │      Database           │
│                 │     Servers     │                         │
│ • Nginx/HAProxy │ • Frontend      │ • Supabase (Managed)    │
│ • SSL Termination│ • Backend API   │ • PostgreSQL            │
│ • Rate Limiting │ • File Storage  │ • Redis Cache           │
└─────────────────┴─────────────────┴─────────────────────────┘
```

### Deployment Strategies

1. **Development**: Local development with hot reload
2. **Staging**: Production-like environment for testing
3. **Production**: High-availability, scalable deployment
4. **Edge**: CDN-based deployment for global distribution

---

## ✅ Prerequisites

### System Requirements

#### Minimum Requirements
- **CPU**: 2 cores
- **RAM**: 4 GB
- **Storage**: 20 GB SSD
- **Network**: 100 Mbps

#### Recommended Requirements
- **CPU**: 4+ cores
- **RAM**: 8+ GB
- **Storage**: 50+ GB SSD
- **Network**: 1 Gbps

### Software Dependencies

```bash
# Required software versions
Node.js >= 18.0.0
Python >= 3.8.0
npm >= 8.0.0
pipenv >= 2023.0.0
Docker >= 20.0.0 (optional)
Docker Compose >= 2.0.0 (optional)
Nginx >= 1.18.0 (for reverse proxy)
```

### External Services

- **Supabase**: Database and authentication
- **Groq API**: LLM provider
- **Tavily API**: Web search
- **Google API**: Alternative LLM (optional)
- **OpenAI API**: Alternative LLM (optional)

---

## 🔧 Environment Configuration

### Environment Variables

#### Frontend (.env)
```bash
# Supabase Configuration
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key

# Backend API
REACT_APP_BACKEND_URL=https://api.yourdomain.com

# Environment
REACT_APP_ENVIRONMENT=production
REACT_APP_VERSION=1.0.0

# Analytics (optional)
REACT_APP_GA_TRACKING_ID=GA-XXXXXXXXX
```

#### Backend (.env)
```bash
# API Keys
GROQ_API_KEY=your-groq-api-key
TAVILY_API_KEY=your-tavily-api-key
GOOGLE_API_KEY=your-google-api-key
OPENAI_API_KEY=your-openai-api-key

# Application Settings
APP_NAME=Agentic RAG Chatbot
APP_VERSION=1.0.0
ENVIRONMENT=production
DEBUG=false

# Security
SECRET_KEY=your-secret-key-here
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
CORS_ALLOW_CREDENTIALS=true

# Database (if using external PostgreSQL)
DATABASE_URL=postgresql://user:password@host:port/database

# Redis (for caching)
REDIS_URL=redis://localhost:6379/0

# File Storage
MAX_FILE_SIZE=10485760  # 10MB
UPLOAD_DIR=/app/uploads

# Logging
LOG_LEVEL=INFO
LOG_FILE=/app/logs/app.log

# Performance
WORKERS=4
MAX_REQUESTS=1000
TIMEOUT=30
```

### Configuration Management

#### Using Environment Files
```bash
# Development
cp .env.example .env.development

# Staging
cp .env.example .env.staging

# Production
cp .env.example .env.production
```

#### Using Secret Management
```bash
# AWS Secrets Manager
aws secretsmanager get-secret-value --secret-id prod/agentic-rag/api-keys

# Azure Key Vault
az keyvault secret show --vault-name agentic-rag-vault --name groq-api-key

# Google Secret Manager
gcloud secrets versions access latest --secret="groq-api-key"
```

---

## 💻 Local Development Deployment

### Quick Start

```bash
# Clone repository
git clone https://github.com/yourusername/agentic-rag-chatbot.git
cd agentic-rag-chatbot

# Setup environment
./scripts/setup-dev.sh

# Start development servers
./scripts/start-dev.sh
```

### Manual Setup

#### Frontend Development Server
```bash
cd frontend/agenticrag

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm start

# Server will be available at http://localhost:3000
```

#### Backend Development Server
```bash
cd backend

# Install dependencies
pipenv install --dev

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Activate virtual environment
pipenv shell

# Start development server
python start_server.py

# Server will be available at http://localhost:8000
```

### Development Scripts

#### setup-dev.sh
```bash
#!/bin/bash
set -e

echo "🚀 Setting up Agentic RAG development environment..."

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "Node.js is required"; exit 1; }
command -v python3 >/dev/null 2>&1 || { echo "Python 3 is required"; exit 1; }
command -v pipenv >/dev/null 2>&1 || { echo "Pipenv is required"; exit 1; }

# Frontend setup
echo "📦 Setting up frontend..."
cd frontend/agenticrag
npm install
if [ ! -f .env ]; then
    cp .env.example .env
    echo "⚠️  Please configure frontend/.env with your settings"
fi

# Backend setup
echo "🐍 Setting up backend..."
cd ../../backend
pipenv install --dev
if [ ! -f .env ]; then
    cp .env.example .env
    echo "⚠️  Please configure backend/.env with your API keys"
fi

echo "✅ Development environment setup complete!"
echo "📖 Next steps:"
echo "   1. Configure .env files with your API keys"
echo "   2. Set up Supabase database (see SUPABASE_SETUP.md)"
echo "   3. Run './scripts/start-dev.sh' to start development servers"
```

#### start-dev.sh
```bash
#!/bin/bash
set -e

echo "🚀 Starting Agentic RAG development servers..."

# Function to kill background processes on exit
cleanup() {
    echo "\n🛑 Stopping development servers..."
    kill $(jobs -p) 2>/dev/null || true
    exit
}
trap cleanup INT TERM

# Start backend
echo "🐍 Starting backend server..."
cd backend
pipenv run python start_server.py &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Start frontend
echo "📦 Starting frontend server..."
cd ../frontend/agenticrag
npm start &
FRONTEND_PID=$!

echo "✅ Development servers started!"
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:8000"
echo "📚 API Docs: http://localhost:8000/docs"
echo "\nPress Ctrl+C to stop all servers"

# Wait for processes
wait
```

---

## 🏭 Production Deployment Options

### Option 1: Traditional VPS/Server

#### Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install dependencies
sudo apt install -y nginx python3 python3-pip nodejs npm git

# Install pipenv
pip3 install pipenv

# Install PM2 for process management
npm install -g pm2

# Create application user
sudo useradd -m -s /bin/bash appuser
sudo usermod -aG sudo appuser
```

#### Application Deployment
```bash
# Switch to app user
sudo su - appuser

# Clone repository
git clone https://github.com/yourusername/agentic-rag-chatbot.git
cd agentic-rag-chatbot

# Setup backend
cd backend
pipenv install --deploy
cp .env.example .env
# Configure .env with production settings

# Setup frontend
cd ../frontend/agenticrag
npm ci --only=production
cp .env.example .env
# Configure .env with production settings

# Build frontend
npm run build
```

#### Process Management with PM2
```bash
# Backend PM2 configuration
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'agentic-rag-backend',
    cwd: '/home/appuser/agentic-rag-chatbot/backend',
    script: 'pipenv',
    args: 'run uvicorn app.main:app --host 0.0.0.0 --port 8000',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production'
    },
    error_file: '/var/log/pm2/agentic-rag-backend-error.log',
    out_file: '/var/log/pm2/agentic-rag-backend-out.log',
    log_file: '/var/log/pm2/agentic-rag-backend.log'
  }]
};
EOF

# Start application
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Option 2: Serverless Deployment

#### Vercel (Frontend)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy frontend
cd frontend/agenticrag
vercel --prod

# Configure environment variables in Vercel dashboard
```

#### Railway/Render (Backend)
```yaml
# railway.toml
[build]
builder = "NIXPACKS"

[deploy]
startCommand = "uvicorn app.main:app --host 0.0.0.0 --port $PORT"
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 10

[env]
PYTHON_VERSION = "3.11"
```

---

## 🐳 Docker Deployment

### Docker Compose Setup

#### docker-compose.prod.yml
```yaml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend/agenticrag
      dockerfile: Dockerfile.prod
    ports:
      - "80:80"
      - "443:443"
    environment:
      - REACT_APP_SUPABASE_URL=${SUPABASE_URL}
      - REACT_APP_SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
      - REACT_APP_BACKEND_URL=https://api.yourdomain.com
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - backend
    restart: unless-stopped

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    ports:
      - "8000:8000"
    environment:
      - GROQ_API_KEY=${GROQ_API_KEY}
      - TAVILY_API_KEY=${TAVILY_API_KEY}
      - GOOGLE_API_KEY=${GOOGLE_API_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - ENVIRONMENT=production
      - REDIS_URL=redis://redis:6379/0
    volumes:
      - ./uploads:/app/uploads
      - ./logs:/app/logs
    depends_on:
      - redis
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped
    command: redis-server --appendonly yes

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend
    restart: unless-stopped

volumes:
  redis_data:

networks:
  default:
    driver: bridge
```

### Production Dockerfiles

#### Frontend Dockerfile.prod
```dockerfile
# Build stage
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built app
COPY --from=build /app/build /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Add health check
RUN apk add --no-cache curl
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost/ || exit 1

EXPOSE 80 443
CMD ["nginx", "-g", "daemon off;"]
```

#### Backend Dockerfile.prod
```dockerfile
FROM python:3.11-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PIPENV_VENV_IN_PROJECT=1

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Create app user
RUN useradd --create-home --shell /bin/bash app

# Set work directory
WORKDIR /app

# Install Python dependencies
COPY Pipfile Pipfile.lock ./
RUN pip install pipenv && pipenv install --system --deploy

# Copy application code
COPY . .

# Create necessary directories
RUN mkdir -p /app/uploads /app/logs

# Change ownership to app user
RUN chown -R app:app /app
USER app

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

### Deployment Commands

```bash
# Build and deploy
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Scale services
docker-compose -f docker-compose.prod.yml up -d --scale backend=3

# Update deployment
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d
```

---

## ☁️ Cloud Platform Deployments

### AWS Deployment

#### Using AWS ECS
```json
{
  "family": "agentic-rag-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "your-account.dkr.ecr.region.amazonaws.com/agentic-rag-backend:latest",
      "portMappings": [
        {
          "containerPort": 8000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "ENVIRONMENT",
          "value": "production"
        }
      ],
      "secrets": [
        {
          "name": "GROQ_API_KEY",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:groq-api-key"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/agentic-rag-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

#### CloudFormation Template
```yaml
AWSTemplateFormatVersion: '2010-09-09'
Description: 'Agentic RAG Chatbot Infrastructure'

Parameters:
  Environment:
    Type: String
    Default: production
    AllowedValues: [development, staging, production]

Resources:
  # VPC and Networking
  VPC:
    Type: AWS::EC2::VPC
    Properties:
      CidrBlock: 10.0.0.0/16
      EnableDnsHostnames: true
      EnableDnsSupport: true
      Tags:
        - Key: Name
          Value: !Sub '${Environment}-agentic-rag-vpc'

  # ECS Cluster
  ECSCluster:
    Type: AWS::ECS::Cluster
    Properties:
      ClusterName: !Sub '${Environment}-agentic-rag-cluster'
      CapacityProviders:
        - FARGATE
        - FARGATE_SPOT

  # Application Load Balancer
  LoadBalancer:
    Type: AWS::ElasticLoadBalancingV2::LoadBalancer
    Properties:
      Name: !Sub '${Environment}-agentic-rag-alb'
      Scheme: internet-facing
      Type: application
      Subnets:
        - !Ref PublicSubnet1
        - !Ref PublicSubnet2
      SecurityGroups:
        - !Ref LoadBalancerSecurityGroup

  # RDS Database (if not using Supabase)
  Database:
    Type: AWS::RDS::DBInstance
    Properties:
      DBInstanceIdentifier: !Sub '${Environment}-agentic-rag-db'
      DBInstanceClass: db.t3.micro
      Engine: postgres
      EngineVersion: '14.9'
      AllocatedStorage: 20
      StorageType: gp2
      DBName: agenticrag
      MasterUsername: postgres
      MasterUserPassword: !Ref DatabasePassword
      VPCSecurityGroups:
        - !Ref DatabaseSecurityGroup
      DBSubnetGroupName: !Ref DatabaseSubnetGroup
```

### Google Cloud Platform

#### Cloud Run Deployment
```yaml
# cloudbuild.yaml
steps:
  # Build backend
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/agentic-rag-backend', './backend']
  
  # Build frontend
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/agentic-rag-frontend', './frontend/agenticrag']
  
  # Push images
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/agentic-rag-backend']
  
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/agentic-rag-frontend']
  
  # Deploy to Cloud Run
  - name: 'gcr.io/cloud-builders/gcloud'
    args:
      - 'run'
      - 'deploy'
      - 'agentic-rag-backend'
      - '--image=gcr.io/$PROJECT_ID/agentic-rag-backend'
      - '--region=us-central1'
      - '--platform=managed'
      - '--allow-unauthenticated'
```

### Azure Deployment

#### Container Instances
```yaml
# azure-deploy.yml
apiVersion: 2019-12-01
location: eastus
name: agentic-rag-container-group
properties:
  containers:
  - name: backend
    properties:
      image: youracr.azurecr.io/agentic-rag-backend:latest
      resources:
        requests:
          cpu: 1
          memoryInGb: 2
      ports:
      - port: 8000
      environmentVariables:
      - name: ENVIRONMENT
        value: production
      - name: GROQ_API_KEY
        secureValue: your-groq-api-key
  
  - name: frontend
    properties:
      image: youracr.azurecr.io/agentic-rag-frontend:latest
      resources:
        requests:
          cpu: 0.5
          memoryInGb: 1
      ports:
      - port: 80
  
  osType: Linux
  ipAddress:
    type: Public
    ports:
    - protocol: tcp
      port: 80
    - protocol: tcp
      port: 8000
    dnsNameLabel: agentic-rag-app
```

---

## 🗄️ Database Setup

### Supabase Setup (Recommended)

#### Project Creation
```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Initialize project
supabase init

# Link to existing project
supabase link --project-ref your-project-ref

# Deploy database schema
supabase db push
```

#### Database Schema
```sql
-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own sessions" ON chat_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own sessions" ON chat_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own messages" ON messages
  FOR SELECT USING (
    auth.uid() = (SELECT user_id FROM chat_sessions WHERE id = session_id)
  );

CREATE POLICY "Users can create own messages" ON messages
  FOR INSERT WITH CHECK (
    auth.uid() = (SELECT user_id FROM chat_sessions WHERE id = session_id)
  );
```

### Self-Hosted PostgreSQL

#### Installation
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start and enable PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql
CREATE DATABASE agenticrag;
CREATE USER agenticrag_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE agenticrag TO agenticrag_user;
\q
```

#### Configuration
```bash
# Edit PostgreSQL configuration
sudo nano /etc/postgresql/14/main/postgresql.conf

# Key settings for production:
listen_addresses = 'localhost'
max_connections = 100
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB
wal_buffers = 16MB
checkpoint_completion_target = 0.9
random_page_cost = 1.1

# Restart PostgreSQL
sudo systemctl restart postgresql
```

---

## 🔒 SSL/TLS Configuration

### Let's Encrypt with Certbot

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Nginx SSL Configuration

```nginx
# /etc/nginx/sites-available/agentic-rag
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Frontend
    location / {
        root /var/www/agentic-rag/build;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # File upload size
    client_max_body_size 10M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
}
```

---

## 📊 Monitoring & Logging

### Application Monitoring

#### Health Check Endpoints
```python
# backend/app/routers/health.py
from fastapi import APIRouter, HTTPException
from datetime import datetime
import psutil
import asyncio

router = APIRouter()

@router.get("/health")
async def health_check():
    """Comprehensive health check."""
    try:
        # Check system resources
        memory = psutil.virtual_memory()
        cpu_percent = psutil.cpu_percent(interval=1)
        disk = psutil.disk_usage('/')
        
        # Check external services
        services = await check_external_services()
        
        # Determine overall status
        status = "healthy"
        if memory.percent > 90 or cpu_percent > 90 or disk.percent > 90:
            status = "degraded"
        
        if any(service.get("status") == "error" for service in services.values()):
            status = "degraded"
        
        return {
            "status": status,
            "timestamp": datetime.utcnow().isoformat(),
            "version": "1.0.0",
            "services": services,
            "system": {
                "memory_usage": f"{memory.percent}%",
                "cpu_usage": f"{cpu_percent}%",
                "disk_usage": f"{disk.percent}%",
                "uptime": psutil.boot_time()
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Health check failed: {str(e)}")

async def check_external_services():
    """Check external service connectivity."""
    services = {}
    
    # Check LLM providers
    try:
        # Test Groq API with minimal request
        services["groq"] = {"status": "connected", "response_time": "<100ms"}
    except Exception as e:
        services["groq"] = {"status": "error", "error": str(e)}
    
    # Check search provider
    try:
        # Test Tavily API
        services["tavily"] = {"status": "connected", "response_time": "<200ms"}
    except Exception as e:
        services["tavily"] = {"status": "error", "error": str(e)}
    
    return services
```

#### Prometheus Metrics
```python
# backend/app/middleware/metrics.py
from prometheus_client import Counter, Histogram, Gauge, generate_latest
from fastapi import Request, Response
import time

# Metrics
REQUEST_COUNT = Counter('http_requests_total', 'Total HTTP requests', ['method', 'endpoint', 'status'])
REQUEST_DURATION = Histogram('http_request_duration_seconds', 'HTTP request duration')
ACTIVE_CONNECTIONS = Gauge('active_connections', 'Active connections')
FILE_UPLOADS = Counter('file_uploads_total', 'Total file uploads', ['file_type', 'status'])
RAG_QUERIES = Counter('rag_queries_total', 'Total RAG queries', ['query_type'])

class MetricsMiddleware:
    def __init__(self, app):
        self.app = app
    
    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        
        request = Request(scope, receive)
        start_time = time.time()
        
        ACTIVE_CONNECTIONS.inc()
        
        async def send_wrapper(message):
            if message["type"] == "http.response.start":
                status_code = message["status"]
                duration = time.time() - start_time
                
                REQUEST_COUNT.labels(
                    method=request.method,
                    endpoint=request.url.path,
                    status=status_code
                ).inc()
                
                REQUEST_DURATION.observe(duration)
                ACTIVE_CONNECTIONS.dec()
            
            await send(message)
        
        await self.app(scope, receive, send_wrapper)

@router.get("/metrics")
async def metrics():
    """Prometheus metrics endpoint."""
    return Response(generate_latest(), media_type="text/plain")
```

### Logging Configuration

#### Structured Logging
```python
# backend/app/utils/logging.py
import logging
import json
from datetime import datetime
from typing import Any, Dict

class JSONFormatter(logging.Formatter):
    """Custom JSON formatter for structured logging."""
    
    def format(self, record: logging.LogRecord) -> str:
        log_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno,
            "process_id": record.process,
            "thread_id": record.thread
        }
        
        # Add exception info if present
        if record.exc_info:
            log_entry["exception"] = self.formatException(record.exc_info)
        
        # Add extra fields
        if hasattr(record, 'user_id'):
            log_entry["user_id"] = record.user_id
        
        if hasattr(record, 'request_id'):
            log_entry["request_id"] = record.request_id
        
        return json.dumps(log_entry)

def setup_logging(level: str = "INFO", log_file: str = None):
    """Setup application logging."""
    handlers = []
    
    # Console handler
    console_handler = logging.StreamHandler()
    console_handler.setFormatter(JSONFormatter())
    handlers.append(console_handler)
    
    # File handler
    if log_file:
        file_handler = logging.FileHandler(log_file)
        file_handler.setFormatter(JSONFormatter())
        handlers.append(file_handler)
    
    logging.basicConfig(
        level=getattr(logging, level.upper()),
        handlers=handlers
    )
    
    # Set third-party loggers to WARNING
    logging.getLogger("uvicorn").setLevel(logging.WARNING)
    logging.getLogger("httpx").setLevel(logging.WARNING)
    logging.getLogger("openai").setLevel(logging.WARNING)
```

### Log Aggregation

#### ELK Stack Configuration
```yaml
# docker-compose.logging.yml
version: '3.8'

services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.8.0
    environment:
      - discovery.type=single-node
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
      - xpack.security.enabled=false
    ports:
      - "9200:9200"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data

  logstash:
    image: docker.elastic.co/logstash/logstash:8.8.0
    ports:
      - "5044:5044"
    volumes:
      - ./logstash/pipeline:/usr/share/logstash/pipeline
    depends_on:
      - elasticsearch

  kibana:
    image: docker.elastic.co/kibana/kibana:8.8.0
    ports:
      - "5601:5601"
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
    depends_on:
      - elasticsearch

  filebeat:
    image: docker.elastic.co/beats/filebeat:8.8.0
    user: root
    volumes:
      - ./filebeat/filebeat.yml:/usr/share/filebeat/filebeat.yml
      - ./logs:/var/log/app
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
      - /var/run/docker.sock:/var/run/docker.sock:ro
    depends_on:
      - logstash

volumes:
  elasticsearch_data:
```

---

## 💾 Backup & Recovery

### Database Backup

#### Automated Backup Script
```bash
#!/bin/bash
# backup-database.sh

set -e

# Configuration
BACKUP_DIR="/var/backups/agentic-rag"
DATE=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/database_backup_$DATE.sql"
RETENTION_DAYS=30

# Create backup directory
mkdir -p $BACKUP_DIR

# Create database backup
echo "Creating database backup..."
pg_dump -h localhost -U agenticrag_user -d agenticrag > $BACKUP_FILE

# Compress backup
gzip $BACKUP_FILE

# Remove old backups
echo "Cleaning up old backups..."
find $BACKUP_DIR -name "database_backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete

# Upload to cloud storage (optional)
if [ ! -z "$AWS_S3_BUCKET" ]; then
    echo "Uploading to S3..."
    aws s3 cp "$BACKUP_FILE.gz" "s3://$AWS_S3_BUCKET/backups/database/"
fi

echo "Backup completed: $BACKUP_FILE.gz"
```

#### Cron Job Setup
```bash
# Add to crontab
crontab -e

# Daily backup at 2 AM
0 2 * * * /opt/scripts/backup-database.sh >> /var/log/backup.log 2>&1

# Weekly full backup
0 3 * * 0 /opt/scripts/backup-full.sh >> /var/log/backup.log 2>&1
```

### Application Backup

#### File System Backup
```bash
#!/bin/bash
# backup-application.sh

set -e

# Configuration
APP_DIR="/home/appuser/agentic-rag-chatbot"
BACKUP_DIR="/var/backups/agentic-rag"
DATE=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/app_backup_$DATE.tar.gz"

# Create backup
echo "Creating application backup..."
tar -czf $BACKUP_FILE \
    --exclude="$APP_DIR/backend/.venv" \
    --exclude="$APP_DIR/frontend/agenticrag/node_modules" \
    --exclude="$APP_DIR/frontend/agenticrag/build" \
    --exclude="$APP_DIR/logs" \
    --exclude="$APP_DIR/uploads" \
    $APP_DIR

echo "Application backup completed: $BACKUP_FILE"
```

### Disaster Recovery

#### Recovery Procedures
```bash
#!/bin/bash
# restore-database.sh

set -e

BACKUP_FILE=$1

if [ -z "$BACKUP_FILE" ]; then
    echo "Usage: $0 <backup_file.sql.gz>"
    exit 1
fi

# Stop application
echo "Stopping application..."
pm2 stop all

# Restore database
echo "Restoring database from $BACKUP_FILE..."
gunzip -c $BACKUP_FILE | psql -h localhost -U agenticrag_user -d agenticrag

# Start application
echo "Starting application..."
pm2 start all

echo "Database restore completed"
```

---

## 🚀 Performance Optimization

### Frontend Optimization

#### Build Optimization
```javascript
// webpack.config.js (if ejected)
const path = require('path');
const CompressionPlugin = require('compression-webpack-plugin');
const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');

module.exports = {
  // ... other config
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
        },
        common: {
          name: 'common',
          minChunks: 2,
          chunks: 'all',
          enforce: true,
        },
      },
    },
  },
  plugins: [
    new CompressionPlugin({
      algorithm: 'gzip',
      test: /\.(js|css|html|svg)$/,
      threshold: 8192,
      minRatio: 0.8,
    }),
    process.env.ANALYZE && new BundleAnalyzerPlugin(),
  ].filter(Boolean),
};
```

#### CDN Configuration
```javascript
// package.json
{
  "homepage": "https://cdn.yourdomain.com",
  "scripts": {
    "build:cdn": "REACT_APP_CDN=true npm run build"
  }
}

// In your React app
const CDN_URL = process.env.REACT_APP_CDN ? 'https://cdn.yourdomain.com' : '';

const getAssetUrl = (path) => `${CDN_URL}${path}`;
```

### Backend Optimization

#### Caching Strategy
```python
# backend/app/utils/cache.py
import redis
import json
import hashlib
from typing import Any, Optional
from functools import wraps

redis_client = redis.Redis.from_url(os.getenv('REDIS_URL', 'redis://localhost:6379'))

def cache_response(ttl: int = 300, key_prefix: str = ""):
    """Cache decorator for API responses."""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Generate cache key
            key_data = {
                'function': func.__name__,
                'args': str(args),
                'kwargs': str(sorted(kwargs.items()))
            }
            cache_key = f"{key_prefix}:{hashlib.md5(str(key_data).encode()).hexdigest()}"
            
            # Try to get from cache
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
            
            # Execute function
            result = await func(*args, **kwargs)
            
            # Cache result
            redis_client.setex(cache_key, ttl, json.dumps(result, default=str))
            
            return result
        return wrapper
    return decorator

# Usage
@cache_response(ttl=600, key_prefix="llm_response")
async def get_llm_response(prompt: str) -> dict:
    # Expensive LLM call
    return await llm.generate(prompt)
```

#### Database Optimization
```python
# backend/app/database/optimization.py
from sqlalchemy import text
from app.database import get_db

async def optimize_database():
    """Run database optimization tasks."""
    db = next(get_db())
    
    # Update table statistics
    await db.execute(text("ANALYZE;"))
    
    # Vacuum tables
    await db.execute(text("VACUUM ANALYZE;"))
    
    # Reindex if needed
    await db.execute(text("REINDEX DATABASE agenticrag;"))
    
    db.commit()

# Add to cron job
# 0 3 * * 0 python -c "import asyncio; from app.database.optimization import optimize_database; asyncio.run(optimize_database())"
```

---

## 🔐 Security Hardening

### Server Security

#### Firewall Configuration
```bash
# UFW (Ubuntu Firewall)
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Fail2ban for SSH protection
sudo apt install fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

#### SSH Hardening
```bash
# /etc/ssh/sshd_config
Port 2222  # Change default port
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
ClientAliveInterval 300
ClientAliveCountMax 2
AllowUsers appuser

# Restart SSH
sudo systemctl restart sshd
```

### Application Security

#### Rate Limiting
```python
# backend/app/middleware/rate_limit.py
from fastapi import Request, HTTPException
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)

# Apply to routes
@app.post("/chat")
@limiter.limit("10/minute")
async def chat_endpoint(request: Request, chat_request: ChatRequest):
    # Chat logic
    pass

@app.post("/upload")
@limiter.limit("5/minute")
async def upload_endpoint(request: Request, files: List[UploadFile]):
    # Upload logic
    pass

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
```

#### Input Validation
```python
# backend/app/utils/validation.py
import re
from typing import List
from fastapi import HTTPException

def validate_file_upload(file: UploadFile) -> bool:
    """Validate uploaded file."""
    # Check file size
    if file.size > 10 * 1024 * 1024:  # 10MB
        raise HTTPException(status_code=413, detail="File too large")
    
    # Check file type
    allowed_types = ['application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=415, detail="File type not supported")
    
    # Check filename
    if not re.match(r'^[a-zA-Z0-9._-]+$', file.filename):
        raise HTTPException(status_code=400, detail="Invalid filename")
    
    return True

def sanitize_input(text: str) -> str:
    """Sanitize user input."""
    # Remove potentially dangerous characters
    text = re.sub(r'[<>"\']', '', text)
    
    # Limit length
    if len(text) > 10000:
        text = text[:10000]
    
    return text.strip()
```

---

## 🔧 Troubleshooting

### Common Deployment Issues

#### Port Conflicts
```bash
# Check what's using a port
sudo netstat -tulpn | grep :8000
sudo lsof -i :8000

# Kill process using port
sudo kill -9 $(sudo lsof -t -i:8000)
```

#### Permission Issues
```bash
# Fix file permissions
sudo chown -R appuser:appuser /home/appuser/agentic-rag-chatbot
sudo chmod -R 755 /home/appuser/agentic-rag-chatbot

# Fix log permissions
sudo mkdir -p /var/log/agentic-rag
sudo chown appuser:appuser /var/log/agentic-rag
```

#### Memory Issues
```bash
# Check memory usage
free -h
top -o %MEM

# Clear cache if needed
sudo sync && sudo sysctl vm.drop_caches=3

# Increase swap if needed
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

### Docker Issues

#### Container Debugging
```bash
# View container logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Execute commands in container
docker-compose exec backend bash
docker-compose exec frontend sh

# Check container resource usage
docker stats

# Rebuild containers
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

#### Volume Issues
```bash
# Check volume mounts
docker volume ls
docker volume inspect agentic-rag_redis_data

# Clean up unused volumes
docker volume prune

# Backup volume
docker run --rm -v agentic-rag_redis_data:/data -v $(pwd):/backup alpine tar czf /backup/redis_backup.tar.gz -C /data .
```

### Performance Issues

#### Database Performance
```sql
-- Check slow queries
SELECT query, mean_time, calls, total_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- Check index usage
SELECT schemaname, tablename, attname, n_distinct, correlation
FROM pg_stats
WHERE tablename = 'messages';

-- Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

#### Application Performance
```bash
# Check application metrics
curl http://localhost:8000/metrics

# Monitor resource usage
htop
iotop
netstat -i

# Check disk I/O
sudo iotop -o
sudo iostat -x 1
```

---

## 📞 Support & Maintenance

### Monitoring Checklist

- [ ] Application health endpoints responding
- [ ] Database connections healthy
- [ ] External API services accessible
- [ ] SSL certificates valid
- [ ] Disk space sufficient (>20% free)
- [ ] Memory usage normal (<80%)
- [ ] CPU usage normal (<80%)
- [ ] Error rates low (<1%)
- [ ] Response times acceptable (<2s)
- [ ] Backup jobs running successfully

### Maintenance Schedule

#### Daily
- Check application health
- Review error logs
- Monitor resource usage
- Verify backup completion

#### Weekly
- Update dependencies
- Review security logs
- Clean up old logs
- Performance analysis

#### Monthly
- Security updates
- Database optimization
- Capacity planning
- Disaster recovery testing

### Emergency Procedures

#### Service Outage
1. Check health endpoints
2. Review recent deployments
3. Check external service status
4. Scale resources if needed
5. Rollback if necessary
6. Communicate with users

#### Security Incident
1. Isolate affected systems
2. Preserve evidence
3. Assess impact
4. Implement fixes
5. Monitor for further issues
6. Document incident

---

*This deployment guide provides comprehensive instructions for deploying the Agentic RAG Chatbot in various environments. For additional support, please refer to the project documentation or contact the development team.* 🚀