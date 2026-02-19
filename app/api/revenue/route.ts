import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";

const REVENUE_FILE = join(process.cwd(), "data", "revenue.json");

export async function GET() {
  try {
    const data = readFileSync(REVENUE_FILE, "utf-8");
    return NextResponse.json(JSON.parse(data));
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
