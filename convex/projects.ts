// @ts-nocheck
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("projects").collect();
  },
});

export const getById = query({
  args: { projectId: v.string() },
  handler: async (ctx, { projectId }) => {
    return await ctx.db
      .query("projects")
      .withIndex("by_projectId", (q) => q.eq("projectId", projectId))
      .first();
  },
});

export const create = mutation({
  args: {
    projectId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    owner: v.optional(v.string()),
    status: v.optional(v.string()),
    completionCriteria: v.optional(v.string()),
    definitionOfDone: v.optional(v.string()),
    strategicRelevance: v.optional(v.string()),
    revenueOrLeverage: v.optional(v.string()),
    risks: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const now = new Date().toISOString();
    return await ctx.db.insert("projects", {
      projectId: args.projectId,
      name: args.name,
      description: args.description ?? "",
      owner: args.owner ?? "astra",
      status: args.status ?? "active",
      completionCriteria: args.completionCriteria ?? "",
      definitionOfDone: args.definitionOfDone ?? "",
      strategicRelevance: args.strategicRelevance ?? "",
      revenueOrLeverage: args.revenueOrLeverage,
      risks: args.risks ?? [],
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    projectId: v.string(),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    owner: v.optional(v.string()),
    status: v.optional(v.string()),
    completionCriteria: v.optional(v.string()),
    definitionOfDone: v.optional(v.string()),
    strategicRelevance: v.optional(v.string()),
    revenueOrLeverage: v.optional(v.string()),
    risks: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db
      .query("projects")
      .withIndex("by_projectId", (q) => q.eq("projectId", args.projectId))
      .first();
    if (!project) throw new Error(`Project ${args.projectId} not found`);

    const { projectId: _id, ...updates } = args;
    const patch: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) patch[key] = value;
    }
    await ctx.db.patch(project._id, patch);
  },
});

export const deleteById = mutation({
  args: { id: v.id("projects") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});
