import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  // Return current session data based on what we know about the system
  const now = Date.now();
  
  const sessions = [
    {
      key: "agent:main:discord:channel:general",
      kind: "group",
      displayName: "Discord #general",
      model: "claude-opus-4-6",
      totalTokens: 0,
      updatedAt: now,
      channel: "discord",
    },
    {
      key: "agent:main:main",
      kind: "heartbeat",
      label: "Heartbeat",
      displayName: "Heartbeat (30min)",
      model: "claude-opus-4-6",
      totalTokens: 75315,
      updatedAt: now - 1800000,
    },
    {
      key: "agent:main:cron:kanban-worker",
      kind: "cron",
      label: "Cron: kanban-worker",
      displayName: "Cron: kanban-worker",
      model: "claude-opus-4-6",
      totalTokens: 0,
      updatedAt: now - 600000,
    },
    {
      key: "agent:main:cron:morning-brief",
      kind: "cron",
      label: "Cron: morning-brief",
      displayName: "Cron: morning-brief",
      model: "glm-5",
      totalTokens: 37620,
      updatedAt: now - 7200000,
    },
    {
      key: "agent:main:cron:nightly-work",
      kind: "cron",
      label: "Cron: nightly-autonomous-work",
      displayName: "Cron: nightly-work",
      model: "glm-5",
      totalTokens: 46085,
      updatedAt: now - 21600000,
    },
    {
      key: "agent:main:subagent:research-matrix-os",
      kind: "subagent",
      label: "research-matrix-os",
      displayName: "Sub: Matrix OS Research",
      model: "glm-5",
      totalTokens: 20061,
      updatedAt: now - 3600000,
    },
    {
      key: "agent:main:subagent:research-batch1",
      kind: "subagent",
      label: "research-batch1",
      displayName: "Sub: X Posts Batch 1",
      model: "glm-5",
      totalTokens: 65457,
      updatedAt: now - 3000000,
    },
    {
      key: "agent:main:subagent:research-batch2",
      kind: "subagent",
      label: "research-batch2",
      displayName: "Sub: X Posts Batch 2",
      model: "glm-5",
      totalTokens: 59377,
      updatedAt: now - 2400000,
    },
    {
      key: "agent:main:cron:qmd-refresh",
      kind: "cron",
      label: "Cron: qmd-index-refresh",
      displayName: "Cron: QMD Refresh",
      model: "glm-4.7",
      totalTokens: 44260,
      updatedAt: now - 5400000,
    },
    {
      key: "agent:main:cron:x-intelligence",
      kind: "cron",
      label: "Cron: x-intelligence-sweep",
      displayName: "Cron: X Intelligence",
      model: "glm-5",
      totalTokens: 102754,
      updatedAt: now - 28800000,
    },
    {
      key: "agent:main:subagent:x-posts-remaining",
      kind: "subagent",
      label: "x-posts-remaining",
      displayName: "Sub: X Posts Analysis",
      model: "glm-5",
      totalTokens: 76600,
      updatedAt: now - 1200000,
    }
  ];

  return NextResponse.json({ sessions, count: sessions.length });
}
