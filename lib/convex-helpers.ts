import type { Task, TaskStatus, Project, ActivityEvent, ActivityEventType, ContentItem, ContentPlatform, ContentStage, CalendarEvent, CalendarEventType } from "./types";
import type { Doc } from "../convex/_generated/dataModel";

export function convexTaskToTask(t: Doc<"tasks">): Task {
  return {
    id: t.taskId,
    title: t.title,
    description: t.description,
    project: t.project,
    owner: t.owner as "astra" | "tyler",
    status: t.status as TaskStatus,
    priority: (t.priority || "medium") as Task["priority"],
    tags: t.tags,
    notes: t.notes.map((n) => ({
      id: n.id,
      body: n.body,
      by: n.by as "astra" | "tyler",
      timestamp: n.timestamp,
    })),
    outputLocation: t.outputLocation,
    reviewers: t.reviewers,
    completionCriteria: t.completionCriteria,
    completionEvidence: t.completionEvidence,
    reviewInstructions: t.reviewInstructions,
    dueDate: t.dueDate,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
    createdBy: t.createdBy as "astra" | "tyler",
    activity: t.activity,
    outcome: t.outcome as Task["outcome"],
    valueGenerated: t.valueGenerated,
  };
}

export function convexProjectToProject(p: Doc<"projects">): Project {
  return {
    id: p.projectId,
    name: p.name,
    description: p.description,
    owner: p.owner as "astra" | "tyler",
    status: p.status as "active" | "paused" | "complete",
    completionCriteria: p.completionCriteria,
    definitionOfDone: p.definitionOfDone,
    strategicRelevance: p.strategicRelevance,
    revenueOrLeverage: p.revenueOrLeverage,
    risks: p.risks,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

export function convexActivityToEvent(e: Doc<"activity_events">): ActivityEvent {
  return {
    id: e.eventId,
    timestamp: e.timestamp,
    action: e.action,
    by: e.byAgent,
    type: e.type as ActivityEventType,
    taskId: e.taskId ?? undefined,
    taskTitle: e.taskTitle ?? undefined,
  };
}

export function convexContentToItem(c: Doc<"content_items">): ContentItem {
  return {
    id: c.contentId,
    title: c.title,
    body: c.body,
    platform: c.platform as ContentPlatform,
    stage: c.stage as ContentStage,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

export function convexCalendarToEvent(e: Doc<"calendar_events">): CalendarEvent {
  return {
    date: e.date,
    time: e.time ?? undefined,
    title: e.title,
    type: e.type as CalendarEventType,
    recurring: e.recurring,
    source: e.source ?? undefined,
  };
}
