// @ts-nocheck
import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

// POST /api/tasks — create or update a task
http.route({
  path: "/api/tasks",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json();
    if (body.taskId && body._update) {
      const { _update, ...updates } = body;
      await ctx.runMutation(api.tasks.update, updates);
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }
    const id = await ctx.runMutation(api.tasks.create, body);
    return new Response(JSON.stringify({ ok: true, id }), { status: 201 });
  }),
});

// GET /api/tasks — list all tasks
http.route({
  path: "/api/tasks",
  method: "GET",
  handler: httpAction(async (ctx) => {
    const tasks = await ctx.runQuery(api.tasks.list);
    return new Response(JSON.stringify(tasks), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),
});

// POST /api/activity — add activity event
http.route({
  path: "/api/activity",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json();
    await ctx.runMutation(api.activity.add, body);
    return new Response(JSON.stringify({ ok: true }), { status: 201 });
  }),
});

// GET /api/activity — list activity
http.route({
  path: "/api/activity",
  method: "GET",
  handler: httpAction(async (ctx) => {
    const events = await ctx.runQuery(api.activity.list, {});
    return new Response(JSON.stringify(events), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),
});

export default http;
