// @ts-nocheck
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("calendar_events").order("asc").collect();
  },
});

export const create = mutation({
  args: {
    eventId: v.string(),
    date: v.string(),
    time: v.optional(v.string()),
    title: v.string(),
    type: v.optional(v.string()),
    recurring: v.optional(v.boolean()),
    source: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("calendar_events", {
      eventId: args.eventId,
      date: args.date,
      time: args.time,
      title: args.title,
      type: args.type ?? "event",
      recurring: args.recurring ?? false,
      source: args.source,
    });
  },
});

export const remove = mutation({
  args: { eventId: v.string() },
  handler: async (ctx, { eventId }) => {
    const event = await ctx.db
      .query("calendar_events")
      .filter((q) => q.eq(q.field("eventId"), eventId))
      .first();
    if (event) await ctx.db.delete(event._id);
  },
});

export const deleteById = mutation({
  args: { id: v.id("calendar_events") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});
