import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const revenuePath = path.join(process.cwd(), "data", "revenue.json");

type RevenueMetric = {
  label: string;
  value: string;
  change?: string;
};

type RevenuePayload = {
  metrics: RevenueMetric[];
  goal: {
    target: number;
    current: number;
    deadline: string;
  };
};

const readRevenue = async (): Promise<RevenuePayload | null> => {
  try {
    const file = await fs.readFile(revenuePath, "utf-8");
    return JSON.parse(file) as RevenuePayload;
  } catch {
    return null;
  }
};

export const GET = async (): Promise<NextResponse> => {
  const data = await readRevenue();
  if (!data) {
    return NextResponse.json({
      metrics: [],
      goal: { target: 40000, current: 0, deadline: "2026-12-31" }
    });
  }
  return NextResponse.json(data);
};
