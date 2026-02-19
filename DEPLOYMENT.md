# Mission Control Deployment Guide

## Quick Deploy to Vercel (Recommended)

### Prerequisites
- GitHub account (you already have: clawdnw)
- Vercel account (sign up with GitHub at vercel.com if you don't have one)

### One-Time Setup

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Login to Vercel**
```bash
vercel login
```
Follow the prompts to authenticate with your GitHub account.

### Deploy

From the `mission-control-app` directory:

```bash
# First deployment
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? Your personal account
# - Link to existing project? No
# - Project name? mission-control (or whatever you want)
# - Directory? ./ (current directory)
# - Override settings? No

# For subsequent deploys:
vercel --prod
```

### Expected Output
- Preview URL: `https://mission-control-<random>.vercel.app`
- Production URL: `https://mission-control.vercel.app` (if available)

### Custom Domain (Optional)
1. Go to vercel.com dashboard
2. Select mission-control project
3. Settings → Domains
4. Add: `mc.nwglobal.dev` or similar
5. Follow DNS setup instructions

## Alternative: Railway (If Vercel fails)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy
railway init
railway up
```

## Environment Variables
None required - all data is file-based JSON.

## Deployment Checklist
- [x] Build passes locally (`npm run build`)
- [x] All pages return 200
- [x] vercel.json configured
- [x] No secrets in code
- [x] Privacy mode works (?demo=true)
- [x] Ready to deploy

## Post-Deployment
1. Test all pages work on live URL
2. Update portfolio with MC link
3. Enable privacy mode for client demos
4. Share link with prospects

## Troubleshooting

### Build fails
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

### API routes 404
Vercel auto-detects Next.js API routes. If they fail, check:
- Ensure `app/api/*/route.ts` files exist
- Check logs: `vercel logs`

### Data not loading
File-based data should deploy with the app. If missing:
- Ensure `data/*.json` files are committed to git
- Check Vercel deployment logs

## Cost
Vercel Hobby tier is FREE for personal projects:
- Unlimited deployments
- Automatic HTTPS
- Global CDN
- 100GB bandwidth/month

Perfect for our use case.
