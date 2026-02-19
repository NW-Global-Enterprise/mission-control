import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const approvalsPath = path.join(process.cwd(), "data", "approvals.json");

type ApprovalItem = {
  id: string;
  type: "pr" | "content" | "config" | "deploy";
  title: string;
  description: string;
  link?: string;
  createdAt: string;
  priority: "low" | "medium" | "high";
};

type ApprovalsPayload = {
  items: ApprovalItem[];
};

const readApprovals = async (): Promise<ApprovalsPayload | null> => {
  try {
    const file = await fs.readFile(approvalsPath, "utf-8");
    return JSON.parse(file) as ApprovalsPayload;
  } catch {
    return null;
  }
};

export const GET = async (): Promise<NextResponse> => {
  const data = await readApprovals();
  if (!data) {
    return NextResponse.json({ items: [] });
  }
  return NextResponse.json(data);
};
