// @ts-nocheck
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("content_items").order("desc").collect();
  },
});

export const create = mutation({
  args: {
    contentId: v.string(),
    title: v.string(),
    body: v.optional(v.string()),
    platform: v.optional(v.string()),
    stage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = new Date().toISOString();
    return await ctx.db.insert("content_items", {
      contentId: args.contentId,
      title: args.title,
      body: args.body ?? "",
      platform: args.platform ?? "X",
      stage: args.stage ?? "idea",
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updateStage = mutation({
  args: {
    contentId: v.string(),
    stage: v.string(),
  },
  handler: async (ctx, { contentId, stage }) => {
    const item = await ctx.db
      .query("content_items")
      .filter((q) => q.eq(q.field("contentId"), contentId))
      .first();
    if (!item) throw new Error(`Content ${contentId} not found`);
    await ctx.db.patch(item._id, { stage, updatedAt: new Date().toISOString() });
  },
});
