import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const directionPath = path.join(process.cwd(), "data", "direction.json");

type Priority = {
  id: string;
  text: string;
  deadline?: string;
};

type Objective = {
  id: string;
  title: string;
  target: string;
  progress: number;
};

type Decision = {
  id: string;
  question: string;
  context: string;
};

type Win = {
  id: string;
  text: string;
  date: string;
};

type Risk = {
  id: string;
  text: string;
  severity: "low" | "medium" | "high";
};

type DirectionPayload = {
  priorities: Priority[];
  revenueObjectives: Objective[];
  pendingDecisions: Decision[];
  recentWins: Win[];
  knownRisks: Risk[];
};

const readDirection = async (): Promise<DirectionPayload | null> => {
  try {
    const file = await fs.readFile(directionPath, "utf-8");
    return JSON.parse(file) as DirectionPayload;
  } catch {
    return null;
  }
};

export const GET = async (): Promise<NextResponse> => {
  const data = await readDirection();
  if (!data) {
    return NextResponse.json({
      priorities: [],
      revenueObjectives: [],
      pendingDecisions: [],
      recentWins: [],
      knownRisks: []
    });
  }
  return NextResponse.json(data);
};
