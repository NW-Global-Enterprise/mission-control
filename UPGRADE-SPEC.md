# Mission Control v2 Upgrade Spec

## Priority 1 — Critical Missing Features

### 1. Proper Markdown Rendering in Brain
- Install `react-markdown` and `remark-gfm` and `rehype-highlight`
- Brain document viewer should render markdown properly (headers, bold, lists, code blocks, tables)
- Add syntax highlighting for code blocks
- Style with Tailwind typography plugin or custom CSS

### 2. Working Cmd+K Search
- The command palette in `components/command/command-palette.tsx` needs to actually work
- Hit the `/api/search` endpoint which already exists
- Search should cover: tasks (by title/description) AND brain documents (by filename/content)
- Keyboard navigation: arrow keys to select, Enter to open, Escape to close
- Results should link to the relevant page (task → /kanban, doc → /brain?doc=path)

### 3. Dashboard Upgrades
- Add "Agent Status" card: show last heartbeat time, current running task (read from a status file)
- Add "Today's Weather" (can be placeholder for now — will be populated by agent)
- Add "Upcoming" section: next 3 Todoist tasks with due dates
- Make the recent activity feed show the last 15 items, not all
- Add a "What Astra is working on" section (reads from `data/agent-status.json`)

### 4. Task Detail Modal/Panel
- Clicking a kanban card should open a detail panel (slide-in from right or modal)
- Show: title, description, tags, created by, full activity history
- Allow editing description and adding notes
- Show a timeline of all activity

## Priority 2 — Important Enhancements

### 5. Calendar Page (/calendar)
- New page: `/app/calendar/page.tsx`
- Monthly calendar grid showing:
  - Todoist task due dates (placeholder data for now in `data/calendar.json`)
  - Cron job schedules (morning brief 8AM, afternoon research 2PM, nightly work 11PM)
  - Custom events
- Click a day to see details
- Add nav link in top-nav

### 6. Settings Page (/settings)
- New page: `/app/settings/page.tsx`
- Show current configuration:
  - Agent name, model, cron jobs
  - Todoist project ID
  - Discord channels
  - Memory directory path
  - Brain folder paths
- Mostly read-only display for now
- Add nav link in top-nav

### 7. Kanban Improvements
- Drag-and-drop between columns (use @dnd-kit/core or HTML5 drag)
- Task cards should show time since last update
- Add priority indicator (colored dot or border)
- Filter by tag or created-by

## Priority 3 — Polish

### 8. Design Refinements
- Add subtle animations to card hovers and page transitions
- Improve the Brain sidebar — add expand/collapse for folders
- Add loading states (skeleton loaders) for async data
- Add empty states with helpful messages
- Improve mobile responsiveness

### 9. Data Files to Create
Create these files in `data/`:
- `agent-status.json` — `{"lastHeartbeat": "...", "currentTask": "...", "status": "idle|working"}`
- `calendar.json` — `{"events": [{"date": "2026-02-17", "title": "...", "type": "cron|task|event"}]}`

## Technical Notes
- Keep using file-based JSON (no database needed)
- Server components where possible
- All new packages: `react-markdown`, `remark-gfm`, `rehype-highlight`, `@dnd-kit/core`, `@dnd-kit/sortable`
- The brain reads from `../memory/` directory (relative to project root)
- Run `npm run build` after all changes to verify zero errors
