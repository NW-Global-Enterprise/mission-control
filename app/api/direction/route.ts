import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

const DIRECTION_PATH = path.join(process.cwd(), "data", "direction.json");

export async function GET() {
  try {
    if (!fs.existsSync(DIRECTION_PATH)) {
      return NextResponse.json(null);
    }
    const data = JSON.parse(fs.readFileSync(DIRECTION_PATH, "utf-8"));
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(null);
  }
}
