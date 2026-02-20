// @ts-nocheck
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tasks").order("desc").collect();
  },
});

export const getByStatus = query({
  args: { status: v.string() },
  handler: async (ctx, { status }) => {
    return await ctx.db
      .query("tasks")
      .withIndex("by_status", (q) => q.eq("status", status))
      .collect();
  },
});

export const getById = query({
  args: { taskId: v.string() },
  handler: async (ctx, { taskId }) => {
    const results = await ctx.db
      .query("tasks")
      .withIndex("by_taskId", (q) => q.eq("taskId", taskId))
      .first();
    return results;
  },
});

export const getByProject = query({
  args: { project: v.string() },
  handler: async (ctx, { project }) => {
    return await ctx.db
      .query("tasks")
      .withIndex("by_project", (q) => q.eq("project", project))
      .collect();
  },
});

export const create = mutation({
  args: {
    taskId: v.string(),
    title: v.string(),
    description: v.optional(v.string()),
    project: v.optional(v.string()),
    owner: v.optional(v.string()),
    status: v.optional(v.string()),
    priority: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(
      v.array(v.object({ id: v.string(), body: v.string(), by: v.string(), timestamp: v.string() }))
    ),
    outputLocation: v.optional(v.string()),
    reviewers: v.optional(v.array(v.string())),
    completionCriteria: v.optional(v.string()),
    completionEvidence: v.optional(v.string()),
    reviewInstructions: v.optional(v.string()),
    dueDate: v.optional(v.string()),
    createdBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = new Date().toISOString();
    const id = await ctx.db.insert("tasks", {
      taskId: args.taskId,
      title: args.title,
      description: args.description ?? "",
      project: args.project ?? "",
      owner: args.owner ?? "astra",
      status: args.status ?? "not-started",
      priority: args.priority ?? "medium",
      tags: args.tags ?? [],
      notes: args.notes ?? [],
      outputLocation: args.outputLocation,
      reviewers: args.reviewers ?? [],
      completionCriteria: args.completionCriteria,
      completionEvidence: args.completionEvidence,
      reviewInstructions: args.reviewInstructions,
      dueDate: args.dueDate,
      createdAt: now,
      updatedAt: now,
      createdBy: args.createdBy ?? "astra",
      activity: [{ timestamp: now, action: "Task created", by: args.createdBy ?? "astra" }],
    });
    return id;
  },
});

export const update = mutation({
  args: {
    taskId: v.string(),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    project: v.optional(v.string()),
    owner: v.optional(v.string()),
    status: v.optional(v.string()),
    priority: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(
      v.array(v.object({ id: v.string(), body: v.string(), by: v.string(), timestamp: v.string() }))
    ),
    outputLocation: v.optional(v.string()),
    reviewers: v.optional(v.array(v.string())),
    completionCriteria: v.optional(v.string()),
    completionEvidence: v.optional(v.string()),
    reviewInstructions: v.optional(v.string()),
    dueDate: v.optional(v.string()),
    activity: v.optional(
      v.array(v.object({ timestamp: v.string(), action: v.string(), by: v.string() }))
    ),
  },
  handler: async (ctx, args) => {
    const task = await ctx.db
      .query("tasks")
      .withIndex("by_taskId", (q) => q.eq("taskId", args.taskId))
      .first();
    if (!task) throw new Error(`Task ${args.taskId} not found`);

    const { taskId: _taskId, ...updates } = args;
    // Filter out undefined values
    const patch: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) patch[key] = value;
    }
    await ctx.db.patch(task._id, patch);
    return task._id;
  },
});

export const remove = mutation({
  args: { taskId: v.string() },
  handler: async (ctx, { taskId }) => {
    const task = await ctx.db
      .query("tasks")
      .withIndex("by_taskId", (q) => q.eq("taskId", taskId))
      .first();
    if (!task) throw new Error(`Task ${taskId} not found`);
    await ctx.db.delete(task._id);
  },
});

export const deleteById = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});
