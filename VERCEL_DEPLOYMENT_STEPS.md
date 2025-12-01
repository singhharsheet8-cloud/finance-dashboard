# 🚀 Vercel Deployment Steps for Finance Dashboard

## GitHub Repository Setup

**Your GitHub Account**: [singhharsheet8-cloud](https://github.com/singhharsheet8-cloud)

### Step 1: Initialize Git Repository (if not already done)

```bash
cd "/Users/harsheet.singh/finance dashboard"

# Initialize git (if not already initialized)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Finance Dashboard with MF, Stocks, and IPO data"

# Add your GitHub repository as remote
git remote add origin https://github.com/singhharsheet8-cloud/finance-dashboard.git

# Or if you prefer SSH:
# git remote add origin git@github.com:singhharsheet8-cloud/finance-dashboard.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**Note**: If the repository doesn't exist on GitHub yet:
1. Go to https://github.com/singhharsheet8-cloud
2. Click "New repository"
3. Name it: `finance-dashboard`
4. Make it **Public** (for free Vercel hosting) or **Private** (if you have Vercel Pro)
5. **Don't** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"
7. Then run the git commands above

---

## Vercel Deployment

### Step 2: Sign Up / Login to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **"Sign Up"** or **"Log In"**
3. Choose **"Continue with GitHub"**
4. Authorize Vercel to access your GitHub account
5. Select your account: **singhharsheet8-cloud**

### Step 3: Import Project

1. In Vercel dashboard, click **"Add New Project"**
2. You'll see your repositories listed
3. Find **"finance-dashboard"** (or the name you used)
4. Click **"Import"**

### Step 4: Configure Project

**Framework Preset**: Next.js (auto-detected)

**Root Directory**: `./` (leave as default)

**Build Settings**:
- **Build Command**: `npm run build` (default)
- **Output Directory**: `.next` (default)
- **Install Command**: `npm install` (default)

**Environment Variables**:
Click **"Environment Variables"** and add:

```
OPENAI_API_KEY = sk-... (your OpenAI API key)
```

**Important**: 
- Add this for **Production**, **Preview**, and **Development** environments
- Click **"Save"** after adding each variable

### Step 5: Deploy

1. Click **"Deploy"**
2. Wait for build to complete (~2-3 minutes)
3. Your site will be live at: `finance-dashboard.vercel.app` (or custom name)

---

## Post-Deployment

### Step 6: Test Your Deployment

```bash
# Test MF API
curl https://your-project.vercel.app/api/mf/detailed?schemeCode=MPP002

# Test Stocks API
curl https://your-project.vercel.app/api/stocks/detailed?symbol=SRF

# Test IPO API
curl https://your-project.vercel.app/api/nse/ipos
```

### Step 7: Custom Domain (Optional)

1. Go to **Settings** → **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions

---

## Quick Deploy via Vercel CLI (Alternative)

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy (first time - will ask questions)
vercel

# Deploy to production
vercel --prod
```

---

## Environment Variables Checklist

Before deploying, ensure you have:

- [x] `OPENAI_API_KEY` - For AI insights (required)
- [ ] Optional: Custom API endpoints if needed

---

## Troubleshooting

### Build Fails
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Fix any TypeScript errors

### API Routes Return 500
- Check serverless function logs in Vercel
- Verify environment variables are set
- Check rate limiting configuration

### Slow API Responses
- Enable caching (already implemented)
- Check function timeout settings (default: 10s, can increase to 30s)

---

## Vercel Configuration File

Create `vercel.json` in project root (optional):

```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["iad1"],
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Access-Control-Allow-Origin",
          "value": "*"
        },
        {
          "key": "Access-Control-Allow-Methods",
          "value": "GET, POST, OPTIONS"
        }
      ]
    }
  ]
}
```

---

## Continuous Deployment

Once connected to GitHub:
- Every push to `main` branch → **Production deployment**
- Every push to other branches → **Preview deployment**
- Pull requests → **Preview deployment** with unique URL

---

## Monitoring

1. **Analytics**: Vercel dashboard → Analytics tab
2. **Logs**: Vercel dashboard → Your project → Functions → View logs
3. **Performance**: Check function execution times and errors

---

## Cost

**Vercel Free Tier Includes:**
- ✅ Unlimited deployments
- ✅ 100GB bandwidth/month
- ✅ Serverless functions (100 executions/day on Hobby)
- ✅ Automatic HTTPS
- ✅ Custom domains
- ✅ Preview deployments

**You'll only pay for:**
- OpenAI API usage (see `OPENAI_COST_PREDICTION.md`)
- Optional: Vercel Pro if you exceed free tier limits

---

## Next Steps After Deployment

1. ✅ Test all API endpoints
2. ✅ Verify AI insights are working
3. ✅ Check mobile responsiveness
4. ✅ Set up custom domain (optional)
5. ✅ Enable analytics
6. ✅ Monitor OpenAI API usage

---

**🎉 Ready to deploy! Follow the steps above to get your Finance Dashboard live on Vercel.**


