import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const agentStatusPath = path.join(process.cwd(), "data", "agent-status.json");

type AgentStatus = {
  name: string;
  status: string;
  currentTask: string | null;
  sessionType: string;
  lastUpdate: string;
  model: string;
  note?: string;
};

type AgentStatusPayload = {
  agents: Record<string, AgentStatus>;
  coordination: {
    doNotDuplicate: string[];
    buildState: string;
    lastCompletedTasks: string[];
  };
  todayStats: {
    tasksCompleted: number;
    subAgentsSpawned: number;
    codexBuilds: number;
    cronRunsOk: number;
    cronRunsFailed: number;
  };
};

const readAgentStatus = async (): Promise<AgentStatusPayload | null> => {
  try {
    const file = await fs.readFile(agentStatusPath, "utf-8");
    return JSON.parse(file) as AgentStatusPayload;
  } catch {
    return null;
  }
};

export const GET = async (): Promise<NextResponse> => {
  const data = await readAgentStatus();
  if (!data) {
    return NextResponse.json({ error: "Agent status not found" }, { status: 404 });
  }
  return NextResponse.json(data);
};
