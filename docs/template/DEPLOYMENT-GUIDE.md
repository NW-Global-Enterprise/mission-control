# Mission Control Deployment Guide

Complete guide for deploying Mission Control to production.

## Deployment Options

### 1. Vercel (Recommended — 5 min setup)

**Pros:**
- Zero-config deployment
- Automatic HTTPS
- Serverless functions for API
- Free tier available
- CI/CD built-in

**Steps:**

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. From MC directory
vercel

# 3. Follow prompts:
# - Link to existing project? No
# - Project name? mission-control
# - Directory? ./
# - Framework? Next.js
# - Override settings? No

# 4. Deploy to production
vercel --prod
```

**Environment Variables (if using Convex):**
```bash
vercel env add CONVEX_DEPLOYMENT
vercel env add NEXT_PUBLIC_CONVEX_URL
```

### 2. DigitalOcean App Platform (Simple VPS)

**Pros:**
- $5/month pricing
- Managed platform
- Automatic SSL
- Direct git integration

**Steps:**

1. Push MC to GitHub repo
2. Go to DigitalOcean → Apps → Create App
3. Connect your repo
4. Configure:
   - Build Command: `npm run build`
   - Run Command: `npm start`
   - Port: `3000`
5. Add environment variables (if needed)
6. Deploy

### 3. AWS Amplify

**Pros:**
- AWS ecosystem integration
- Pay-as-you-go
- Auto-scaling
- Easy custom domains

**Steps:**

```bash
# 1. Install Amplify CLI
npm install -g @aws-amplify/cli

# 2. Configure AWS credentials
amplify configure

# 3. Initialize
amplify init

# 4. Add hosting
amplify add hosting

# 5. Publish
amplify publish
```

### 4. Self-Hosted VPS (Ubuntu/Debian)

**Pros:**
- Full control
- Cheapest long-term
- Can run other services
- No vendor lock-in

**Full setup for Ubuntu 22.04:**

```bash
# 1. Update system
sudo apt update && sudo apt upgrade -y

# 2. Install Node.js 20+
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# 3. Install PM2 (process manager)
sudo npm install -g pm2

# 4. Clone your repo
cd /var/www
git clone https://github.com/YourOrg/mission-control.git
cd mission-control

# 5. Install dependencies
npm install

# 6. Build for production
npm run build

# 7. Create .env.local
cat > .env.local << EOF
PORT=3000
NODE_ENV=production
EOF

# 8. Start with PM2
pm2 start npm --name "mission-control" -- start
pm2 save
pm2 startup

# 9. Install nginx (reverse proxy)
sudo apt install -y nginx

# 10. Configure nginx
sudo tee /etc/nginx/sites-available/mission-control << EOF
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# 11. Enable site
sudo ln -s /etc/nginx/sites-available/mission-control /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# 12. Install SSL with Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com

# Done! Visit https://your-domain.com
```

**PM2 Management:**
```bash
pm2 status              # Check status
pm2 logs mission-control  # View logs
pm2 restart mission-control  # Restart
pm2 stop mission-control     # Stop
pm2 delete mission-control   # Remove
```

### 5. Railway.app

**Pros:**
- Git-based deployment
- $5/month
- Simple as Vercel
- Built-in databases

**Steps:**

1. Go to [railway.app](https://railway.app)
2. New Project → Deploy from GitHub
3. Select your MC repo
4. Railway auto-detects Next.js
5. Deploy

**Environment Variables:**
Add in Railway dashboard → Variables

### 6. Fly.io

**Pros:**
- Global edge deployment
- Free tier generous
- Runs Docker containers

**Steps:**

```bash
# 1. Install flyctl
curl -L https://fly.io/install.sh | sh

# 2. Login
flyctl auth login

# 3. Create Dockerfile (if not exists)
cat > Dockerfile << 'EOF'
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
EOF

# 4. Launch app
flyctl launch

# 5. Deploy
flyctl deploy
```

## Domain Setup

### Custom Domain (any provider)

**Vercel:**
```bash
vercel domains add your-domain.com
# Then add DNS records from Vercel dashboard
```

**Self-hosted (nginx):**
1. Point A record to your server IP
2. Update nginx config with your domain
3. Run certbot for SSL

**Cloudflare (recommended for self-hosted):**
1. Add domain to Cloudflare
2. Point A record to your server
3. Enable proxy (orange cloud)
4. SSL/TLS → Full (strict)

## Database Options (If Using Convex)

### Convex (Recommended)

```bash
# 1. Sign up at convex.dev
# 2. Install Convex CLI
npm install -g convex

# 3. Initialize
npx convex dev

# 4. Deploy to production
npx convex deploy
```

### Alternative: Supabase (if you prefer SQL)

```bash
# 1. Create project at supabase.com
# 2. Get connection string
# 3. Add to .env.local
DATABASE_URL=postgresql://...

# 4. Run migrations (you'll need to adapt MC for SQL)
```

## Monitoring & Logging

### Simple: Built-in Logging

```bash
# PM2 logs
pm2 logs mission-control

# Or stream to file
pm2 start npm --name "mission-control" -- start \
  --output /var/log/mc-out.log \
  --error /var/log/mc-error.log
```

### Advanced: Sentry

```bash
# 1. Install Sentry SDK
npm install @sentry/nextjs

# 2. Initialize
npx @sentry/wizard -i nextjs

# 3. Add DSN to .env.local
SENTRY_DSN=your-dsn-here
```

### Uptime Monitoring

**UptimeRobot (Free):**
1. Add monitor at uptimerobot.com
2. Monitor URL: `https://your-domain.com/api/health`
3. Get alerts via email/Slack

## Backups

### File-based Mode

```bash
# Backup script (run via cron)
#!/bin/bash
BACKUP_DIR=/var/backups/mission-control
DATE=$(date +%Y-%m-%d)

mkdir -p $BACKUP_DIR
tar -czf $BACKUP_DIR/mc-data-$DATE.tar.gz /var/www/mission-control/data

# Keep last 30 days
find $BACKUP_DIR -name "mc-data-*.tar.gz" -mtime +30 -delete
```

Add to crontab:
```bash
0 2 * * * /path/to/backup-script.sh
```

### Convex Mode

Convex handles backups automatically.

## Security Checklist

- [ ] Environment variables not committed to git
- [ ] HTTPS enabled (SSL certificate)
- [ ] Firewall configured (UFW on Ubuntu)
- [ ] Regular updates (`npm audit fix`)
- [ ] Access control if exposing publicly (add auth)
- [ ] API rate limiting (if public-facing)
- [ ] Database credentials rotated regularly

## Adding Authentication (Optional)

If you want to expose MC publicly with login:

```bash
npm install next-auth
```

See [NextAuth.js docs](https://next-auth.js.org/) for full setup.

## Performance Optimization

### 1. Enable Output Caching

```typescript
// next.config.ts
export default {
  output: 'standalone',
  experimental: {
    outputFileTracingRoot: path.join(__dirname, '../../'),
  },
}
```

### 2. CDN for Static Assets

Use Cloudflare or Vercel's built-in CDN.

### 3. Database Indexing

If using Convex, indexes are automatic. For SQL, index your query columns.

## Troubleshooting

### Build fails

```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Port already in use

```bash
# Find process
lsof -i :3000

# Kill it
kill -9 <PID>
```

### Can't connect to database

Check firewall rules and connection string.

### High memory usage

```bash
# Increase Node memory
NODE_OPTIONS="--max-old-space-size=4096" npm start
```

## Cost Estimates

| Provider | Starter | Production | Notes |
|----------|---------|------------|-------|
| Vercel | Free | $20/mo | Hobby → Pro |
| Railway | Free | $5/mo | 500h/mo → unlimited |
| DigitalOcean | $5/mo | $12/mo | Basic → Pro |
| Fly.io | Free | $5/mo | 3 shared CPUs |
| Self-hosted | $5/mo | $10/mo | VPS cost only |
| Convex | Free | $25/mo | If using Convex backend |

---

**Questions?** Check [GitHub Issues](https://github.com/NW-Global-Enterprise/mission-control/issues) or docs.
