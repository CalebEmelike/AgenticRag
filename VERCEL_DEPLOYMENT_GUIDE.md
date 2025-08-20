# 🚀 Vercel Deployment Guide - Agentic RAG Chatbot

## 📋 Overview

This guide will walk you through deploying the Agentic RAG Chatbot frontend to Vercel. The deployment includes:

- **Frontend**: React application with Supabase integration
- **Environment Variables**: Secure configuration management
- **Custom Domain**: Optional domain setup
- **Performance Optimization**: Caching and build optimization

---

## 🛠️ Prerequisites

### Required Accounts
- [Vercel Account](https://vercel.com) (free tier available)
- [GitHub Account](https://github.com) (for Git integration)
- [Supabase Account](https://supabase.com) (for database)

### Required Information
- Supabase Project URL
- Supabase Anon Key
- Backend API URL (if deploying backend separately)

---

## 🚀 Deployment Methods

### Method 1: Vercel CLI (Recommended)

#### Step 1: Install Vercel CLI
```bash
# Install globally
npm install -g vercel

# Or use npx (no installation required)
npx vercel
```

#### Step 2: Login to Vercel
```bash
vercel login
```

#### Step 3: Navigate to Frontend Directory
```bash
cd frontend/agenticrag
```

#### Step 4: Deploy
```bash
# For first deployment
vercel

# Follow the prompts:
# ? Set up and deploy "~/path/to/frontend/agenticrag"? [Y/n] y
# ? Which scope do you want to deploy to? [Your Account]
# ? Link to existing project? [y/N] n
# ? What's your project's name? agentic-rag-chatbot
# ? In which directory is your code located? ./

# For production deployment
vercel --prod
```

### Method 2: Git Integration (Automatic Deployments)

#### Step 1: Push to GitHub
```bash
# Initialize git repository (if not already done)
git init
git add .
git commit -m "Initial commit"

# Add remote repository
git remote add origin https://github.com/yourusername/agentic-rag-chatbot.git
git push -u origin main
```

#### Step 2: Connect to Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Import your GitHub repository
4. Configure the project:
   - **Framework Preset**: Create React App
   - **Root Directory**: `frontend/agenticrag`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`
   - **Install Command**: `npm install`

---

## ⚙️ Environment Variables Configuration

### Step 1: Access Environment Variables
1. Go to your project dashboard on Vercel
2. Navigate to **Settings** → **Environment Variables**

### Step 2: Add Required Variables

#### Production Environment Variables
```bash
# Supabase Configuration
REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-supabase-anon-key

# Backend API URL (update with your backend deployment)
REACT_APP_BACKEND_URL=https://your-backend-api.com

# Optional: Environment identifier
REACT_APP_ENVIRONMENT=production
```

#### Environment Variable Setup
1. **Name**: `REACT_APP_SUPABASE_URL`
   - **Value**: Your Supabase project URL
   - **Environments**: Production, Preview, Development

2. **Name**: `REACT_APP_SUPABASE_ANON_KEY`
   - **Value**: Your Supabase anon key
   - **Environments**: Production, Preview, Development

3. **Name**: `REACT_APP_BACKEND_URL`
   - **Value**: Your backend API URL
   - **Environments**: Production, Preview, Development

### Step 3: Redeploy
After adding environment variables, trigger a new deployment:
```bash
vercel --prod
```

---

## 🔧 Configuration Files

### vercel.json Configuration
The project includes a `vercel.json` file with optimized settings:

```json
{
  "version": 2,
  "name": "agentic-rag-chatbot",
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "build"
      }
    }
  ],
  "routes": [
    {
      "src": "/static/(.*)",
      "headers": {
        "cache-control": "public, max-age=31536000, immutable"
      }
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
```

### .vercelignore Configuration
Excludes unnecessary files from deployment:

```
node_modules
.env.local
coverage
*.log
.DS_Store
README.md
```

---

## 🌐 Custom Domain Setup (Optional)

### Step 1: Add Domain
1. Go to your project dashboard
2. Navigate to **Settings** → **Domains**
3. Click "Add Domain"
4. Enter your domain name

### Step 2: Configure DNS
Add the following DNS records to your domain provider:

#### For Root Domain (example.com)
```
Type: A
Name: @
Value: 76.76.19.19
```

#### For Subdomain (www.example.com)
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

### Step 3: SSL Certificate
Vercel automatically provisions SSL certificates for custom domains.

---

## 📊 Performance Optimization

### Build Optimization
The deployment includes several optimizations:

1. **Static Asset Caching**: 1-year cache for static files
2. **Gzip Compression**: Automatic compression
3. **Tree Shaking**: Unused code elimination
4. **Code Splitting**: Automatic chunk splitting

### Performance Monitoring
```bash
# Analyze bundle size
npm run build
npx webpack-bundle-analyzer build/static/js/*.js
```

### Lighthouse Scores
Vercel provides automatic Lighthouse audits:
- Performance: 90+
- Accessibility: 95+
- Best Practices: 90+
- SEO: 90+

---

## 🔍 Monitoring & Analytics

### Vercel Analytics
1. Go to your project dashboard
2. Navigate to **Analytics**
3. Enable Vercel Analytics for detailed insights

### Web Vitals
Monitor Core Web Vitals:
- **LCP** (Largest Contentful Paint): < 2.5s
- **FID** (First Input Delay): < 100ms
- **CLS** (Cumulative Layout Shift): < 0.1

### Error Monitoring
Integrate with error tracking services:
```bash
# Install Sentry (optional)
npm install @sentry/react @sentry/tracing
```

---

## 🚨 Troubleshooting

### Common Issues

#### Build Failures
```bash
# Check build logs
vercel logs

# Local build test
npm run build
```

#### Environment Variable Issues
1. Ensure variables start with `REACT_APP_`
2. Check variable names match exactly
3. Redeploy after adding variables

#### Routing Issues
```json
// Ensure vercel.json includes SPA routing
{
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
```

#### CORS Issues
If backend is on different domain:
```javascript
// Update backend CORS settings
const corsOptions = {
  origin: [
    'https://your-vercel-app.vercel.app',
    'https://your-custom-domain.com'
  ],
  credentials: true
};
```

### Debug Commands
```bash
# Check deployment status
vercel ls

# View deployment logs
vercel logs [deployment-url]

# Inspect deployment
vercel inspect [deployment-url]

# Remove deployment
vercel rm [deployment-url]
```

---

## 🔄 Continuous Deployment

### Automatic Deployments
With Git integration:
- **Production**: Deploys from `main` branch
- **Preview**: Deploys from feature branches
- **Development**: Local development environment

### Branch Protection
```bash
# Deploy specific branch to production
vercel --prod --target production

# Deploy to preview
vercel --target preview
```

### Deployment Hooks
```bash
# Add deployment webhook
curl -X POST https://api.vercel.com/v1/integrations/deploy/[hook-id]
```

---

## 📋 Deployment Checklist

### Pre-Deployment
- [ ] Environment variables configured
- [ ] Supabase database setup complete
- [ ] Build runs successfully locally
- [ ] All tests passing
- [ ] Dependencies updated

### Post-Deployment
- [ ] Application loads correctly
- [ ] Authentication works
- [ ] Chat functionality operational
- [ ] File upload working
- [ ] Performance metrics acceptable
- [ ] Error monitoring active

### Production Readiness
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active
- [ ] Analytics enabled
- [ ] Backup strategy in place
- [ ] Monitoring alerts configured

---

## 🔗 Useful Links

- [Vercel Documentation](https://vercel.com/docs)
- [Vercel CLI Reference](https://vercel.com/docs/cli)
- [React Deployment Guide](https://create-react-app.dev/docs/deployment/)
- [Supabase Documentation](https://supabase.com/docs)
- [Performance Best Practices](https://web.dev/performance/)

---

## 📞 Support

If you encounter issues:

1. **Check Vercel Status**: [status.vercel.com](https://status.vercel.com)
2. **Community Support**: [Vercel Discord](https://discord.gg/vercel)
3. **Documentation**: [vercel.com/docs](https://vercel.com/docs)
4. **GitHub Issues**: Create an issue in the project repository

---

*Happy deploying! 🚀*