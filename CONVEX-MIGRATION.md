# Convex Migration — Setup Instructions

## What's Done

✅ Convex schema created (`convex/schema.ts`) — 5 tables matching existing data  
✅ Convex functions created — queries/mutations for tasks, projects, activity, content, calendar  
✅ HTTP API for external writes (`convex/http.ts`)  
✅ All pages converted to use Convex React hooks (`useQuery`)  
✅ All API routes updated to use Convex HTTP client  
✅ ConvexProvider added to app layout  
✅ Type helpers to map Convex docs → existing types  
✅ Seed script to migrate existing data → Convex  
✅ Removed SQLite dependency + old files  

## What You Need to Do (ONE command)

```bash
cd /Users/tylernw/.openclaw/workspace/mission-control-app
./scripts/setup-convex.sh
```

This will:
1. Open browser to create Convex project (free account)
2. Generate types (`convex/_generated/`)
3. Seed data from `data/tasks.json` + `data/projects.json`
4. Add `NEXT_PUBLIC_CONVEX_URL` to `.env.local`

## After Setup

Start dev:
```bash
npm run dev          # Terminal 1 — Next.js
npx convex dev       # Terminal 2 — Convex sync
```

Visit: http://localhost:3333

## What Changes

**Before (SQLite):**
- File-based database at `data/mc.db`
- Concurrent writes caused corruption
- No real-time updates
- Localhost only

**After (Convex):**
- Cloud-hosted reactive database
- Real-time sync across all sessions
- No file locking issues
- Cron jobs can write via HTTP API (`/api/tasks`, `/api/activity`)
- Pages get live updates automatically

## Cron Integration

Cron jobs continue writing via HTTP:
```bash
curl -X POST https://your-deployment.convex.site/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "New task", "status": "not-started"}'
```

The Convex HTTP routes (`convex/http.ts`) handle these writes.

## Files Changed

- ✅ `convex/` — schema + functions (new)
- ✅ `lib/convex-provider.tsx` — React provider (new)
- ✅ `lib/convex-helpers.ts` — type mappers (new)
- ✅ `lib/convex-server.ts` — HTTP client for API routes (new)
- ✅ `app/*/page.tsx` — all pages use `useQuery` now
- ✅ `app/api/*/route.ts` — all routes use Convex client
- ❌ `lib/db.ts` — deleted (was SQLite)
- ❌ `scripts/migrate-to-sqlite.ts` — deleted
- ❌ `scripts/sync-json-to-sqlite.ts` — deleted

## Deploy to Production

```bash
npx convex deploy
npm run build
```

Convex free tier: 1M rows, 1GB storage, unlimited reads. More than enough for MC.

## Rollback (if needed)

```bash
git checkout main
```

Old SQLite setup is preserved on `main` branch.

## Questions

Convex docs: https://docs.convex.dev  
This branch: `feat/convex-migration`
