import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { isDemoModeServer, sanitizeDirection } from "@/lib/privacy";

const DIRECTION_PATH = path.join(process.cwd(), "data", "direction.json");

export async function GET(request: NextRequest) {
  try {
    const demoMode = isDemoModeServer(request);
    
    if (demoMode) {
      return NextResponse.json(sanitizeDirection(null));
    }
    
    if (!fs.existsSync(DIRECTION_PATH)) {
      return NextResponse.json(null);
    }
    const data = JSON.parse(fs.readFileSync(DIRECTION_PATH, "utf-8"));
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(null);
  }
}
