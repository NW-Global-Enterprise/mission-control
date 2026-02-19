import { NextResponse } from "next/server";

const BASE = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3333";

async function safeFetch(path: string) {
  try {
    const res = await fetch(`${BASE}${path}`);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const [tasks, calendar, crm, revenue, vitals, value] = await Promise.all([
    safeFetch("/api/tasks"),
    safeFetch("/api/calendar"),
    safeFetch("/api/crm"),
    safeFetch("/api/revenue"),
    safeFetch("/api/vitals"),
    safeFetch("/api/value"),
  ]);

  const taskList = tasks?.tasks ?? [];
  const taskStats = {
    total: taskList.length,
    byStatus: {
      "not-started": taskList.filter((t: { status: string }) => t.status === "not-started").length,
      "in-progress": taskList.filter((t: { status: string }) => t.status === "in-progress").length,
      blocked: taskList.filter((t: { status: string }) => t.status === "blocked").length,
      review: taskList.filter((t: { status: string }) => t.status === "review").length,
      complete: taskList.filter((t: { status: string }) => t.status === "complete").length,
    },
  };

  return NextResponse.json({
    tasks,
    taskStats,
    calendar,
    crm,
    revenue,
    vitals,
    value,
    timestamp: new Date().toISOString(),
  });
}
