// @ts-nocheck
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const results = await ctx.db
      .query("activity_events")
      .order("desc")
      .take(limit ?? 50);
    return results;
  },
});

export const add = mutation({
  args: {
    eventId: v.string(),
    timestamp: v.string(),
    action: v.string(),
    byAgent: v.string(),
    type: v.optional(v.string()),
    taskId: v.optional(v.string()),
    taskTitle: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("activity_events", {
      eventId: args.eventId,
      timestamp: args.timestamp,
      action: args.action,
      byAgent: args.byAgent,
      type: args.type ?? "system",
      taskId: args.taskId,
      taskTitle: args.taskTitle,
    });
  },
});
