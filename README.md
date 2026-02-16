# Mission Control — NW Global Enterprise

> If it's not here, it doesn't exist.

Mission Control is the single source of truth for NW Global Enterprise. It represents everything happening in the company: what exists, what's moving, what's blocked, what shipped, where outputs live, and what decisions remain.

## Structure

```
docs/
  direction.md      — Current priorities, objectives, revenue initiatives, pending decisions
  state.md          — Recent wins, known risks, active blockers
  revenue/          — Revenue tracking, expense log, path progress
projects/
  README.md         — Project index
  [project-name]/   — One folder per project with spec, tasks, and outputs
sops/              — Standard operating procedures
```

## Rules

1. **Every task has:** name, project, single owner, status, progress notes, output location, reviewers (if needed)
2. **Statuses:** `Not Started` → `In Progress` → `Blocked` → `Review` → `Complete`
3. **Every project has:** purpose, strategic relevance, revenue/leverage potential, active tasks, owner, phase, risks
4. **Definition of done:** Output exists in a durable location, is usable without explanation, matches objective, passed review if required
5. **If someone asks "what did this produce?" the answer must be clear — or it's not done.**

## North Star

**$40,000 net profit** — Two Mac Studios for local model inference and infrastructure scaling.

## Team

- **Tyler** — Founder-operator. Final authority on spending, external commitments, strategic direction.
- **Astra** — Chief of Staff. Operational authority, coordination, enforcement, Mission Control ownership.
- **Codex** — Builder/coder (when online). Ships artifacts and technical deliverables.
