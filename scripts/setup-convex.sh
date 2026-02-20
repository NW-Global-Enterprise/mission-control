#!/bin/bash
# Run this once to set up Convex:
# 1. Creates a Convex project (opens browser for auth)
# 2. Generates types
# 3. Seeds data from existing SQLite/JSON

set -e

echo "=== Setting up Convex for Mission Control ==="
echo ""
echo "This will open your browser to authenticate with Convex."
echo "Create a free account if you don't have one."
echo ""

cd "$(dirname "$0")/.."

# Configure new project + generate types
npx convex dev --once --configure=new

echo ""
echo "✅ Convex project created and types generated!"
echo ""
echo "Now seeding data from existing database..."

# Run seed script
npx tsx scripts/seed-convex.ts

echo ""
echo "✅ Data seeded! Add NEXT_PUBLIC_CONVEX_URL to .env.local:"
echo "   (It should already be in .env.local from 'convex dev')"
echo ""
echo "Start dev server: npm run dev"
echo "Start Convex:     npx convex dev (in separate terminal)"
