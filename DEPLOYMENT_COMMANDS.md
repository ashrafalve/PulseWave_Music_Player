# Quick Deployment Commands

## Production Build

```bash
# Build for production
npm run build

# Preview production build locally
npm run preview

# Both in sequence
npm run build && npm run preview
```

## Deploy to Vercel

```bash
# Option 1: Git integration (recommended)
# Push to GitHub, connect on vercel.com

# Option 2: CLI
npm i -g vercel
vercel

# Vercel will automatically:
# - Build with: npm run build
# - Deploy from: dist/
```

## Deploy to Netlify

```bash
# Option 1: Git integration
# Connect GitHub repo on netlify.com
# Build: npm run build
# Publish: dist/

# Option 2: CLI
npm i -g netlify-cli
netlify deploy --prod --dir=dist
```

## Deploy to GitHub Pages

```bash
# 1. Update vite.config.ts:
# base: '/repo-name/'

npm run build

# 2. Create gh-pages branch and push dist/
git checkout --orphan gh-pages
git --work-tree dist add --all
git --work-tree dist commit -m "Deploy"
git push origin HEAD:gh-pages
git checkout main
rm -r dist
```

## Deploy to Firebase

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

## Self-Hosted / VPS

```bash
# Build
npm run build

# Copy dist folder to your server
scp -r dist/ user@yourserver.com:/var/www/app/

# Or use rsync for large deployments
rsync -avz dist/ user@yourserver.com:/var/www/app/

# Nginx config example:
# server {
#   listen 80;
#   server_name yourapp.com;
#   root /var/www/app;
#   index index.html;
#   
#   location / {
#     try_files $uri $uri/ /index.html;
#   }
# }
```

## Docker Build & Deploy

```bash
# Build Docker image
docker build -t music-player:latest .

# Run locally
docker run -p 3000:80 music-player:latest

# Push to registry (Docker Hub)
docker tag music-player:latest yourusername/music-player:latest
docker push yourusername/music-player:latest

# Deploy to Docker container
docker run -d -p 80:80 yourusername/music-player:latest
```

## Azure Static Web Apps

```bash
az staticwebapp create \
  --name my-music-player \
  --resource-group my-group \
  --source https://github.com/username/repo \
  --location westus \
  --build-folder dist
```

## AWS S3 + CloudFront

```bash
# Build
npm run build

# Sync to S3
aws s3 sync dist/ s3://my-bucket/app --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id XXXXX \
  --paths "/*"
```

## Environment Setup

No environment variables required! App works out of the box.

If you need to add custom config, create `.env`:
```
VITE_APP_TITLE=My Music Player
VITE_API_TIMEOUT=30000
```

Access in code:
```typescript
const title = import.meta.env.VITE_APP_TITLE
```

## Recommended Deployment Flow

```bash
# 1. Development
npm run dev

# 2. Build and test locally
npm run build
npm run preview

# 3. Push to git
git add .
git commit -m "Ready for production"
git push origin main

# 4. Deploy
# Platform auto-deploys from git, OR
# Manually deploy using commands above
```

## Bundle Size Check

```bash
# Analyze bundle
npm install -D rollup-plugin-visualizer
# Update vite.config.ts with visualizer plugin
npm run build
# Open dist/stats.html
```

## Cleaning Up

```bash
# Remove build artifacts
rm -rf dist
rm -rf .vite-ssg-temp

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules
npm install
```

## Production Checklist

- [x] `npm run build` succeeds
- [x] `npm run preview` works locally
- [x] All features tested
- [x] No console errors
- [x] Mobile responsive checked
- [x] Browser compatibility tested

---

**Current Status: ✅ READY FOR DEPLOYMENT**

Choose any platform above and deploy in minutes!
