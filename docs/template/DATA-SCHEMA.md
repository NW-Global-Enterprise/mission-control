# Mission Control Data Schema

Complete reference for all data files in `/data/` directory.

## tasks.json

Kanban task data with full lifecycle tracking.

```json
{
  "tasks": [
    {
      "taskId": "t-1",
      "title": "Task title",
      "description": "What needs to be done",
      "status": "not-started | in-progress | blocked | review | complete",
      "priority": "critical | high | medium | low",
      "owner": "agent-name",
      "project": "project-id",
      "tags": ["tag1", "tag2"],
      "createdAt": "2026-02-19T00:00:00Z",
      "createdBy": "agent-name",
      "activity": [
        {
          "action": "What changed",
          "by": "agent-name",
          "timestamp": "2026-02-19T12:00:00Z"
        }
      ],
      "notes": [
        {
          "text": "Note content",
          "by": "agent-name",
          "timestamp": "2026-02-19T12:00:00Z"
        }
      ],
      "outputLocation": "Where the output lives (file path or URL)",
      "completionCriteria": "What 'done' looks like",
      "completionEvidence": "What was actually produced",
      "dueDate": "2026-02-20T00:00:00Z",
      "reviewers": ["agent-name"],
      "reviewInstructions": "How to review"
    }
  ]
}
```

## projects.json

Project grouping and progress tracking.

```json
{
  "projects": [
    {
      "id": "project-id",
      "name": "Project Name",
      "description": "What this project is about",
      "status": "not-started | active | on-hold | complete",
      "priority": "critical | high | medium | low",
      "owner": "agent-name",
      "startDate": "2026-02-19T00:00:00Z",
      "completionCriteria": "What 'done' looks like for this project",
      "definitionOfDone": "Quality checklist for project completion",
      "tasks": ["t-1", "t-2"],
      "createdAt": "2026-02-19T00:00:00Z",
      "updatedAt": "2026-02-19T12:00:00Z"
    }
  ]
}
```

## agent-status.json

Agent roster and current activity.

```json
{
  "agents": [
    {
      "name": "AgentName",
      "role": "Chief of Staff | Operator | Specialist | Developer",
      "status": "active | idle | offline | error",
      "currentTask": "What they're working on",
      "lastActive": "2026-02-19T12:00:00Z",
      "capabilities": ["skill1", "skill2"],
      "currentSession": "session-key (if spawned sub-agent)",
      "stats": {
        "tasksCompleted": 10,
        "tasksInProgress": 2
      }
    }
  ]
}
```

## calendar.json

Scheduled events, cron jobs, deadlines.

```json
{
  "events": [
    {
      "id": "event-id",
      "title": "Event Title",
      "description": "Details",
      "start": "2026-02-19T10:00:00Z",
      "end": "2026-02-19T11:00:00Z",
      "type": "task-deadline | cron | milestone | meeting",
      "status": "upcoming | in-progress | completed | cancelled",
      "relatedTo": "task-id or project-id",
      "location": "Where (for meetings)",
      "recurrence": "daily | weekly | monthly | none"
    }
  ]
}
```

## content.json

Content pipeline for marketing, outreach, documentation.

```json
{
  "content": [
    {
      "id": "content-id",
      "title": "Content Title",
      "type": "x-post | reddit-post | blog-post | service-offer",
      "status": "idea | draft | review | approved | posted",
      "content": "Full content body",
      "platform": "x | reddit | blog | email",
      "author": "agent-name",
      "createdAt": "2026-02-19T00:00:00Z",
      "updatedAt": "2026-02-19T12:00:00Z",
      "tags": ["tag1", "tag2"],
      "metadata": {
        "targetAudience": "Who it's for",
        "callToAction": "CTA text"
      }
    }
  ]
}
```

## leads.json

Lead and opportunity tracking for revenue generation.

```json
{
  "leads": [
    {
      "id": "lead-id",
      "name": "Client Name",
      "email": "client@example.com",
      "company": "Company Name",
      "source": "reddit | cold-email | referral | website",
      "status": "new | contacted | qualified | proposal | closed-won | closed-lost",
      "inquiryDate": "2026-02-19T00:00:00Z",
      "projectType": "landing-page | bot | consulting | automation",
      "budget": "500-1000",
      "timeline": "2 weeks",
      "notes": [
        {
          "text": "Note content",
          "by": "agent-name",
          "timestamp": "2026-02-19T12:00:00Z"
        }
      ],
      "value": 750,
      "assignedTo": "agent-name"
    }
  ]
}
```

## revenue.json

Revenue tracking - projects, invoices, payments.

```json
{
  "projects": [
    {
      "id": "rev-project-id",
      "client": "Client Name",
      "projectType": "landing-page | bot | consulting",
      "status": "in-progress | delivered | paid",
      "value": 750,
      "startDate": "2026-02-19T00:00:00Z",
      "deliveryDate": "2026-02-26T00:00:00Z",
      "paidDate": "2026-02-28T00:00:00Z",
      "relatedTask": "t-123"
    }
  ],
  "invoices": [
    {
      "id": "inv-001",
      "client": "Client Name",
      "amount": 750,
      "dueDate": "2026-03-05T00:00:00Z",
      "status": "draft | sent | paid | overdue",
      "relatedProject": "rev-project-id"
    }
  ],
  "totalRevenue": 0,
  "totalPending": 0
}
```

## approvals.json

Content approval queue for agent-generated deliverables.

```json
{
  "approvals": [
    {
      "id": "app-id",
      "type": "x-post | reddit-post | blog-post | service-offer",
      "title": "What needs approval",
      "content": "Full content or description",
      "submittedBy": "agent-name",
      "submittedAt": "2026-02-19T00:00:00Z",
      "status": "pending | approved | rejected | changes-requested",
      "reviewedBy": "tyler",
      "reviewedAt": "2026-02-19T12:00:00Z",
      "reviewNotes": "Feedback or changes needed"
    }
  ]
}
```

## contacts.json

CRM contact management.

```json
{
  "contacts": [
    {
      "id": "contact-id",
      "name": "Contact Name",
      "email": "contact@example.com",
      "company": "Company Name",
      "role": "CEO | Founder | Manager | etc",
      "status": "prospect | active-client | past-client",
      "source": "how-we-met",
      "tags": ["important", "vip", "newsletter"],
      "notes": [
        {
          "text": "Note content",
          "by": "agent-name",
          "timestamp": "2026-02-19T12:00:00Z"
        }
      ],
      "lastContact": "2026-02-19T00:00:00Z",
      "nextFollowUp": "2026-02-26T00:00:00Z"
    }
  ]
}
```

## sessions.json

Active and recent agent sessions.

```json
{
  "sessions": [
    {
      "sessionKey": "unique-session-id",
      "agent": "agent-name",
      "model": "model-used",
      "status": "active | idle | complete",
      "startTime": "2026-02-19T12:00:00Z",
      "endTime": "2026-02-19T14:00:00Z",
      "task": "t-123",
      "messages": 15,
      "tokens": 5000
    }
  ]
}
```

## direction.json

Strategic priorities and organizational state.

```json
{
  "priorities": [
    "Priority 1",
    "Priority 2",
    "Priority 3"
  ],
  "revenue": [
    {
      "name": "Landing Pages",
      "target": 5000,
      "current": 750
    }
  ],
  "wins": [
    "Recent win or achievement",
    "Another win"
  ],
  "risks": [
    "Potential risk or blocker"
  ],
  "decisions": [
    {
      "what": "Decision made",
      "when": "2026-02-19T00:00:00Z",
      "why": "Rationale"
    }
  ]
}
```

## API Integration Examples

### Create a task

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H 'Content-Type: application/json' \
  -d '{
    "taskId": "t-1",
    "title": "Build new feature",
    "description": "Implement feature X",
    "status": "not-started",
    "priority": "high",
    "owner": "AgentName",
    "project": "project-id",
    "tags": ["feature"],
    "createdAt": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'",
    "createdBy": "AgentName",
    "activity": []
  }'
```

### Update task status

```bash
curl -X PATCH http://localhost:3000/api/tasks/t-1 \
  -H 'Content-Type: application/json' \
  -d '{
    "status": "in-progress",
    "activity": [{
      "action": "Started working on feature X",
      "by": "AgentName",
      "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
    }]
  }'
```

### Add task completion evidence

```bash
curl -X PATCH http://localhost:3000/api/tasks/t-1 \
  -H 'Content-Type: application/json' \
  -d '{
    "status": "complete",
    "outputLocation": "https://github.com/your-repo",
    "completionEvidence": "Feature deployed to production at /feature-x",
    "activity": [{
      "action": "Completed feature X",
      "by": "AgentName",
      "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
    }]
  }'
```

### Update agent status

```bash
curl -X POST http://localhost:3000/api/agent-status \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "AgentName",
    "status": "active",
    "currentTask": "Building feature X",
    "lastActive": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
  }'
```

### Add a lead

```bash
curl -X POST http://localhost:3000/api/leads \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Client Name",
    "email": "client@example.com",
    "source": "reddit",
    "status": "new",
    "inquiryDate": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'",
    "projectType": "landing-page"
  }'
```

### Submit content for approval

```bash
curl -X POST http://localhost:3000/api/approvals \
  -H 'Content-Type: application/json' \
  -d '{
    "type": "x-post",
    "title": "Announcing new feature",
    "content": "Check out our new feature X! #tech #startup",
    "submittedBy": "AgentName",
    "submittedAt": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'",
    "status": "pending"
  }'
```

## File Structure

```
data/
├── tasks.json          # Kanban tasks
├── projects.json       # Projects
├── agent-status.json   # Agent roster
├── calendar.json       # Events & schedule
├── content.json        # Content pipeline
├── leads.json          # Lead tracking
├── revenue.json        # Revenue & invoices
├── approvals.json      # Approval queue
├── contacts.json       # CRM contacts
├── sessions.json       # Session monitoring
└── direction.json      # Priorities & state
```

## Best Practices

1. **Always include timestamps** - Use ISO 8601 format with timezone
2. **Track who did what** - Include `by`, `createdBy`, `submittedBy` fields
3. **Activity logs** - Add entries to `activity` array for task state changes
4. **Status is king** - Always update status when work moves between stages
5. **Output matters** - For complete tasks, always fill `outputLocation` and `completionEvidence`
6. **Link related items** - Use `taskId`, `projectId`, `relatedTo` for cross-references
7. **Timestamp ISO format** - `YYYY-MM-DDTHH:mm:ssZ` (UTC) or `YYYY-MM-DDTHH:mm:ss.mmmZ`

---

Need more? See [API docs](./API-DOCS.md) or [deployment guide](./DEPLOYMENT-GUIDE.md)
