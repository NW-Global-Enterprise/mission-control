import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { isDemoModeServer, sanitizeCRMData } from "@/lib/privacy";

const CRM_PATH = path.join(process.cwd(), "data", "crm.json");

export async function GET(request: NextRequest) {
  try {
    const demoMode = isDemoModeServer(request);
    
    if (demoMode) {
      return NextResponse.json(sanitizeCRMData(null));
    }
    
    if (!fs.existsSync(CRM_PATH)) {
      return NextResponse.json({ contacts: [], leads: [], clients: [], stats: { totalContacts: 0, activeLeads: 0, activeClients: 0, totalRevenue: 0, lifetimeValue: 0 }, pipeline: { stages: [], value: {} } });
    }
    const data = JSON.parse(fs.readFileSync(CRM_PATH, "utf-8"));
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ contacts: [], leads: [], clients: [], stats: { totalContacts: 0, activeLeads: 0, activeClients: 0, totalRevenue: 0, lifetimeValue: 0 }, pipeline: { stages: [], value: {} } });
  }
}
