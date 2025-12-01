# 🚀 Deployment Guide - Finance Dashboard

## Overview

This guide covers deploying the Finance Dashboard to **Vercel** (recommended) or **Netlify**. Both platforms offer free tiers with excellent Next.js support.

---

## 📋 Pre-Deployment Checklist

### ✅ Code Quality
- [x] All duplicate code removed
- [x] No build errors
- [x] TypeScript compilation passes
- [x] All API routes working
- [x] Environment variables documented

### ✅ Testing
- [ ] All API endpoints tested locally
- [ ] Mutual Funds data fetching verified
- [ ] Stocks data fetching verified
- [ ] IPO data fetching verified
- [ ] AI insights generation tested

### ✅ Configuration
- [ ] Environment variables prepared
- [ ] API keys secured
- [ ] CORS settings configured
- [ ] Rate limiting configured

---

## 🔧 Environment Variables

Create a `.env.local` file (for local) and set these in your hosting platform:

### Required Variables

```bash
# OpenAI API Key (for AI insights)
OPENAI_API_KEY=sk-...

# Optional: Custom API endpoints
# NSE_API_URL=https://...
# BSE_API_URL=https://...
```

### Optional Variables

```bash
# Rate limiting (defaults provided)
# RATE_LIMIT_REQUESTS=60
# RATE_LIMIT_WINDOW=60000

# Cache TTL (in milliseconds)
# CACHE_TTL=3600000
```

---

## 🌐 Option 1: Vercel Deployment (Recommended)

### Why Vercel?
- ✅ **Best Next.js support** - Built by Next.js creators
- ✅ **Automatic deployments** from GitHub
- ✅ **Serverless functions** - Perfect for API routes
- ✅ **Free tier** - Generous limits
- ✅ **Edge network** - Fast global CDN
- ✅ **Zero configuration** - Works out of the box

### Step-by-Step Deployment

#### 1. Prepare Your Repository

```bash
# Ensure all changes are committed
git add .
git commit -m "Ready for deployment"
git push origin main
```

#### 2. Create Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub (recommended)
3. Authorize Vercel to access your repositories

#### 3. Import Project

1. Click **"Add New Project"**
2. Select your GitHub repository
3. Vercel will auto-detect Next.js

#### 4. Configure Project Settings

**Framework Preset:** Next.js (auto-detected)

**Build Settings:**
- Build Command: `npm run build` (default)
- Output Directory: `.next` (default)
- Install Command: `npm install` (default)

**Root Directory:** `./` (if repo is at root)

#### 5. Environment Variables

1. Go to **Settings** → **Environment Variables**
2. Add each variable:
   - `OPENAI_API_KEY` = `sk-...`
   - Add for **Production**, **Preview**, and **Development**

#### 6. Deploy

1. Click **"Deploy"**
2. Wait for build to complete (~2-3 minutes)
3. Your site will be live at `your-project.vercel.app`

#### 7. Custom Domain (Optional)

1. Go to **Settings** → **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions

### Vercel Configuration File

Create `vercel.json` (optional, for advanced config):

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

### Vercel CLI Deployment (Alternative)

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy to production
vercel --prod
```

---

## 🌐 Option 2: Netlify Deployment

### Why Netlify?
- ✅ **Free tier** with good limits
- ✅ **Continuous deployment** from Git
- ✅ **Serverless functions** support
- ✅ **Easy configuration**
- ✅ **Custom domains** included

### Step-by-Step Deployment

#### 1. Prepare Your Repository

```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

#### 2. Create Netlify Account

1. Go to [netlify.com](https://netlify.com)
2. Sign up with GitHub
3. Authorize Netlify access

#### 3. Import Project

1. Click **"Add new site"** → **"Import an existing project"**
2. Select your GitHub repository
3. Configure build settings

#### 4. Configure Build Settings

**Build command:** `npm run build`

**Publish directory:** `.next`

**Base directory:** `./` (if repo is at root)

**Node version:** `18.x` or `20.x` (set in `package.json`)

#### 5. Environment Variables

1. Go to **Site settings** → **Environment variables**
2. Add:
   - `OPENAI_API_KEY` = `sk-...`
   - Set for **Production**, **Deploy previews**, and **Branch deploys**

#### 6. Deploy

1. Click **"Deploy site"**
2. Wait for build (~3-5 minutes)
3. Your site will be live at `your-project.netlify.app`

### Netlify Configuration File

Create `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200

[[headers]]
  for = "/api/*"
  [headers.values]
    Access-Control-Allow-Origin = "*"
    Access-Control-Allow-Methods = "GET, POST, OPTIONS"
```

**Note:** Netlify requires additional setup for Next.js API routes. You may need to use Netlify Functions or configure Next.js for static export.

---

## 🔍 Post-Deployment Testing

### 1. Test API Endpoints

```bash
# Test Mutual Funds API
curl https://your-site.vercel.app/api/mf/detailed?schemeCode=MPP002

# Test Stocks API
curl https://your-site.vercel.app/api/stocks/detailed?symbol=RELIANCE

# Test IPO API
curl https://your-site.vercel.app/api/nse/ipos
```

### 2. Test Frontend Pages

- [ ] Home page loads
- [ ] Mutual Funds page loads
- [ ] Stocks page loads
- [ ] IPO page loads
- [ ] Dashboard page loads
- [ ] Navigation works
- [ ] Dark mode works

### 3. Test AI Insights

- [ ] Generate MF insight
- [ ] Generate Stock insight
- [ ] Generate IPO insight
- [ ] Check OpenAI API usage

---

## 🐛 Troubleshooting

### Build Errors

**Error: Module not found**
```bash
# Solution: Ensure all dependencies are in package.json
npm install
```

**Error: TypeScript errors**
```bash
# Solution: Fix TypeScript errors
npm run build
```

**Error: Environment variables missing**
```bash
# Solution: Add all required env vars in hosting platform
```

### Runtime Errors

**Error: API routes returning 500**
- Check server logs in Vercel/Netlify dashboard
- Verify environment variables are set
- Check rate limiting configuration

**Error: CORS issues**
- Verify CORS headers in `middleware.ts`
- Check API route configurations

**Error: Timeout errors**
- Increase function timeout in `vercel.json` or Netlify settings
- Optimize slow API calls

### Performance Issues

**Slow API responses**
- Enable caching (already implemented)
- Use CDN for static assets
- Optimize database queries (if any)

**Large bundle size**
- Run `npm run build` and check bundle analyzer
- Code split large components
- Lazy load heavy dependencies

---

## 📊 Monitoring & Analytics

### Vercel Analytics

1. Go to **Analytics** tab in Vercel dashboard
2. Enable **Web Analytics** (free tier available)
3. Monitor:
   - Page views
   - Performance metrics
   - Error rates

### Custom Monitoring

Add error tracking (optional):

```typescript
// lib/utils/error-tracker.ts
export function trackError(error: Error, context: any) {
  // Send to Sentry, LogRocket, etc.
  console.error('Error:', error, context);
}
```

---

## 🔐 Security Best Practices

### 1. Environment Variables
- ✅ Never commit `.env.local` to Git
- ✅ Use different keys for dev/staging/prod
- ✅ Rotate API keys regularly

### 2. API Security
- ✅ Rate limiting enabled (already implemented)
- ✅ Input validation (already implemented)
- ✅ CORS configured (already implemented)

### 3. Content Security
- ✅ Add CSP headers in `next.config.js`
- ✅ Sanitize user inputs
- ✅ Validate API responses

---

## 📈 Scaling Considerations

### Free Tier Limits

**Vercel:**
- 100GB bandwidth/month
- Unlimited requests
- 100 serverless function executions/day (hobby)
- 10s function timeout

**Netlify:**
- 100GB bandwidth/month
- 300 build minutes/month
- 125K serverless function invocations/month

### When to Upgrade

Upgrade to paid tier if:
- Exceeding bandwidth limits
- Need longer function timeouts
- Require more build minutes
- Need priority support

---

## 🚀 Continuous Deployment

### Automatic Deployments

Both platforms automatically deploy when you push to:
- `main` branch → Production
- Other branches → Preview deployments

### Deployment Workflow

```bash
# 1. Make changes locally
git checkout -b feature/new-feature

# 2. Test locally
npm run dev

# 3. Commit and push
git add .
git commit -m "Add new feature"
git push origin feature/new-feature

# 4. Create PR (optional)
# Vercel/Netlify will create preview deployment

# 5. Merge to main
# Triggers production deployment
```

---

## 📝 Deployment Checklist

### Before Deployment
- [ ] All tests passing
- [ ] Build succeeds locally (`npm run build`)
- [ ] No console errors
- [ ] Environment variables documented
- [ ] README updated

### During Deployment
- [ ] Repository pushed to GitHub
- [ ] Project imported to Vercel/Netlify
- [ ] Environment variables configured
- [ ] Build settings verified
- [ ] Initial deployment successful

### After Deployment
- [ ] All pages load correctly
- [ ] API endpoints working
- [ ] AI insights generating
- [ ] No console errors in browser
- [ ] Mobile responsive
- [ ] Performance acceptable

---

## 🎯 Next Steps After Deployment

1. **Set up custom domain** (optional)
2. **Configure analytics** (Vercel Analytics or Google Analytics)
3. **Set up error monitoring** (Sentry, LogRocket)
4. **Monitor API usage** (OpenAI dashboard)
5. **Set up alerts** for errors and high usage
6. **Document API endpoints** for users
7. **Create user guide** for the dashboard

---

## 📞 Support

### Vercel
- Documentation: [vercel.com/docs](https://vercel.com/docs)
- Support: [vercel.com/support](https://vercel.com/support)
- Discord: [vercel.com/discord](https://vercel.com/discord)

### Netlify
- Documentation: [docs.netlify.com](https://docs.netlify.com)
- Support: [netlify.com/support](https://netlify.com/support)
- Forums: [answers.netlify.com](https://answers.netlify.com)

---

## ✅ Final Checklist

- [ ] Code deployed successfully
- [ ] All pages working
- [ ] API endpoints functional
- [ ] Environment variables set
- [ ] Custom domain configured (if applicable)
- [ ] Analytics enabled
- [ ] Error monitoring set up
- [ ] Documentation updated
- [ ] Team notified

**🎉 Congratulations! Your Finance Dashboard is now live!**


