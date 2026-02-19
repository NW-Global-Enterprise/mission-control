// @ts-nocheck
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  tasks: defineTable({
    taskId: v.string(), // e.g. "t-142"
    title: v.string(),
    description: v.string(),
    project: v.string(),
    owner: v.string(),
    status: v.string(), // not-started, in-progress, review, complete, blocked, killed
    priority: v.string(), // critical, high, medium, low
    tags: v.array(v.string()),
    notes: v.array(
      v.object({
        id: v.string(),
        body: v.string(),
        by: v.string(),
        timestamp: v.string(),
      })
    ),
    outputLocation: v.optional(v.string()),
    reviewers: v.array(v.string()),
    completionCriteria: v.optional(v.string()),
    completionEvidence: v.optional(v.string()),
    reviewInstructions: v.optional(v.string()),
    dueDate: v.optional(v.string()),
    createdAt: v.string(),
    updatedAt: v.string(),
    createdBy: v.string(),
    activity: v.array(
      v.object({
        timestamp: v.string(),
        action: v.string(),
        by: v.string(),
      })
    ),
    outcome: v.optional(v.string()), // value, busywork, pending, mixed
    valueGenerated: v.optional(v.string()), // description of value created
  })
    .index("by_status", ["status"])
    .index("by_project", ["project"])
    .index("by_owner", ["owner"])
    .index("by_taskId", ["taskId"])
    .index("by_outcome", ["outcome"]),

  projects: defineTable({
    projectId: v.string(),
    name: v.string(),
    description: v.string(),
    owner: v.string(),
    status: v.string(),
    completionCriteria: v.string(),
    definitionOfDone: v.string(),
    strategicRelevance: v.string(),
    revenueOrLeverage: v.optional(v.string()),
    risks: v.array(v.string()),
    createdAt: v.string(),
    updatedAt: v.string(),
  }).index("by_projectId", ["projectId"]),

  activity_events: defineTable({
    eventId: v.string(),
    timestamp: v.string(),
    action: v.string(),
    byAgent: v.string(),
    type: v.string(),
    taskId: v.optional(v.string()),
    taskTitle: v.optional(v.string()),
  }).index("by_timestamp", ["timestamp"]),

  content_items: defineTable({
    contentId: v.string(),
    title: v.string(),
    body: v.string(),
    platform: v.string(),
    stage: v.string(),
    createdAt: v.string(),
    updatedAt: v.string(),
  }).index("by_stage", ["stage"]),

  calendar_events: defineTable({
    eventId: v.string(),
    date: v.string(),
    time: v.optional(v.string()),
    title: v.string(),
    type: v.string(),
    recurring: v.boolean(),
    source: v.optional(v.string()),
  }).index("by_date", ["date"]),
});
