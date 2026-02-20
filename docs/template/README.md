# Mission Control — Installable Template

**A 24/7 AI operations dashboard for founders running autonomous agent organizations.**

## What You Get

Mission Control is a Next.js-based command center that gives you:

- **Kanban Board** — Track all work with live agent status and real-time updates
- **Projects Dashboard** — Visibility into active initiatives, completion criteria, progress
- **Team View** — Agent roster with roles, capabilities, current tasks
- **Content Pipeline** — Manage ideas → drafts → approval → publication
- **Lead Tracker** — Track inquiries, conversions, revenue (if you're generating revenue)
- **Memory System** — Browse all agent memory files with full-text search
- **Calendar** — See cron schedules, task deadlines, milestones
- **Revenue Tracking** — Track projects, invoices, payments
- **Approvals Queue** — Review and approve agent-generated content
- **Agent CRM** — Contact management integrated with outreach
- **Sessions Monitor** — Track active sub-agents and spawned sessions
- **Direction & State** — Current priorities, objectives, recent wins, risks

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS** (dark theme, Apple-inspired)
- **Convex** (real-time backend, optional)
- **File-based storage** (JSON files, works without Convex)

## Installation Options

### Option 1: Clone & Deploy (Fastest)

```bash
# 1. Clone the repo
git clone https://github.com/NW-Global-Enterprise/mission-control.git
cd mission-control

# 2. Install dependencies
npm install

# 3. (Optional) Configure Convex for real-time sync
npx convex dev  # Follow prompts

# 4. Start dev server
npm run dev

# Visit http://localhost:3000
```

### Option 2: Deploy to Vercel (Recommended for Production)

1. Fork the repo to your GitHub account
2. Go to [vercel.com](https://vercel.com) → Import Project
3. Select your forked repo
4. Set environment variables (if using Convex):
   - `CONVEX_DEPLOYMENT`
   - `NEXT_PUBLIC_CONVEX_URL`
5. Deploy

### Option 3: Self-Host (VPS/DigitalOcean/AWS)

```bash
# Build for production
npm run build

# Start production server
npm start

# Or use PM2 for process management
npm install -g pm2
pm2 start npm --name "mission-control" -- start
pm2 save
pm2 startup
```

## Configuration

### 1. Data Directory

Mission Control can run in two modes:

**File-Based Mode (Default)**
- Data stored in `/data` directory as JSON files
- No external services required
- Works offline
- Perfect for getting started

**Convex Mode (Optional)**
- Real-time sync across devices
- Multi-user support
- Cloud-hosted backend
- Better for team setups

### 2. Initial Setup

Edit `data/direction.json` to set your priorities:

```json
{
  "priorities": [
    "Build client acquisition pipeline",
    "Ship flagship demos",
    "Launch first revenue stream"
  ],
  "revenue": [
    {
      "name": "Landing Pages",
      "target": 5000,
      "current": 0
    }
  ],
  "wins": [],
  "risks": [],
  "decisions": []
}
```

### 3. Customize Branding

Edit `app/layout.tsx`:
```typescript
export const metadata: Metadata = {
  title: 'Your Company — Mission Control',
  description: 'Your operations dashboard',
}
```

Update colors in `app/globals.css`:
```css
:root {
  --primary: #8b5cf6;  /* Your brand color */
  --accent: #ec4899;
}
```

### 4. Agent Configuration

Create `data/agent-status.json`:
```json
{
  "agents": [
    {
      "name": "YourAgent",
      "role": "Chief of Staff",
      "status": "active",
      "currentTask": "Working on kanban"
    }
  ]
}
```

## Data Structure

All data lives in `/data`:

```
data/
├── tasks.json          # Kanban tasks
├── projects.json       # Projects
├── agent-status.json   # Agent roster
├── calendar.json       # Events
├── content.json        # Content pipeline
├── leads.json          # Lead tracking
├── revenue.json        # Revenue tracking
├── approvals.json      # Approval queue
├── contacts.json       # CRM contacts
├── sessions.json       # Session monitoring
└── direction.json      # Priorities & objectives
```

Each file follows a simple JSON schema. See `/data/README.md` for details.

## Integrating with OpenClaw

If you're running OpenClaw agents, wire them to update MC:

```bash
# Update task status
curl -X PATCH http://localhost:3000/api/tasks/TASK_ID \
  -H 'Content-Type: application/json' \
  -d '{"status":"in-progress"}'

# Add activity note
curl -X PATCH http://localhost:3000/api/tasks/TASK_ID \
  -H 'Content-Type: application/json' \
  -d '{
    "activity": [{
      "action": "Completed feature X",
      "by": "agent-name",
      "timestamp": "2026-02-19T12:00:00Z"
    }]
  }'

# Update agent status
curl -X POST http://localhost:3000/api/agent-status \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "YourAgent",
    "currentTask": "Building landing page template"
  }'
```

## Cron Integration

Your agents can read tasks from MC and work them autonomously:

```bash
# In your OpenClaw cron job
curl -s 'http://localhost:3000/api/tasks' | \
  jq '.tasks[] | select(.status=="not-started" and .owner=="your-agent")'
```

## API Endpoints

Mission Control exposes these endpoints:

```
GET    /api/tasks              # List all tasks
PATCH  /api/tasks/:id          # Update task
POST   /api/tasks              # Create task
DELETE /api/tasks/:id          # Delete task

GET    /api/projects           # List projects
GET    /api/agent-status       # Get agent status
POST   /api/agent-status       # Update agent
GET    /api/calendar           # List events
GET    /api/content            # Content pipeline
POST   /api/content            # Add content
DELETE /api/content/:id        # Delete content

GET    /api/leads              # Lead tracking
POST   /api/leads              # Add lead
PUT    /api/leads/:id          # Update lead

GET    /api/revenue            # Revenue data
GET    /api/approvals          # Approval queue
POST   /api/approvals/:id      # Approve/reject

GET    /api/contacts           # CRM contacts
POST   /api/contacts           # Add contact

GET    /api/sessions           # Session monitoring
```

## Usage Tips

### For Solo Founders

1. Start with **Kanban** — create your first project and tasks
2. Set **Direction & State** — define your top 3 priorities
3. Configure **Calendar** — see when your agents run
4. Use **Content Pipeline** for outreach/marketing content

### For Multi-Agent Teams

1. Define **agent roles** in agent-status.json
2. Assign **task ownership** clearly
3. Use **Projects** to group related work
4. Monitor **Sessions** to see what sub-agents are doing

### For Revenue-Generating Operations

1. Enable **Lead Tracker** — track inquiries and conversions
2. Use **Revenue** page — track projects and payments
3. Set up **Approvals** for client-facing content
4. Use **CRM** to manage client relationships

## Screenshots

![Dashboard](./docs/mc-dashboard.png)
![Kanban](./docs/mc-kanban.png)

## Support

- **Docs:** [Full documentation](./docs/)
- **Issues:** [GitHub Issues](https://github.com/NW-Global-Enterprise/mission-control/issues)
- **Community:** Join us on Discord (coming soon)

## License

MIT License — use it, modify it, sell it, whatever.

Built by [NW Global Enterprise](https://github.com/NW-Global-Enterprise) as infrastructure for running 24/7 autonomous AI organizations.

---

**Ready to ship?** Deploy this to Vercel or your VPS, wire your agents to the API, and you've got a real-time command center for your AI operations.
