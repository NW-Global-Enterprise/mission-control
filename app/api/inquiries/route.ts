import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { InquiryPayload, InquiryStats, Inquiry } from "@/lib/types";

const INQUIRIES_PATH = path.join(process.cwd(), "data/inquiries.json");

export async function GET() {
  try {
    const data = await fs.readFile(INQUIRIES_PATH, "utf-8");
    const payload: InquiryPayload = JSON.parse(data);
    return NextResponse.json(payload);
  } catch (error) {
    return NextResponse.json(
      { inquiries: [], stats: { total: 0, new: 0, contacted: 0, quoted: 0, accepted: 0, rejected: 0, converted: 0 }, lastUpdated: new Date().toISOString() },
      { status: 200 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = await fs.readFile(INQUIRIES_PATH, "utf-8");
    const payload: InquiryPayload = JSON.parse(data);

    const newInquiry: Inquiry = {
      id: `inq-${Date.now()}`,
      clientName: body.clientName || "Unknown",
      contact: body.contact || "",
      source: body.source || "direct",
      projectType: body.projectType || "Landing Page",
      budget: body.budget || "",
      description: body.description || "",
      status: "new",
      quotedPrice: body.quotedPrice || undefined,
      followUpDate: body.followUpDate || undefined,
      notes: body.notes || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    payload.inquiries.push(newInquiry);
    payload.stats = calculateStats(payload.inquiries);
    payload.lastUpdated = new Date().toISOString();

    await fs.writeFile(INQUIRIES_PATH, JSON.stringify(payload, null, 2));
    return NextResponse.json(newInquiry);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create inquiry" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const data = await fs.readFile(INQUIRIES_PATH, "utf-8");
    const payload: InquiryPayload = JSON.parse(data);

    const index = payload.inquiries.findIndex((i) => i.id === body.id);
    if (index === -1) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }

    payload.inquiries[index] = {
      ...payload.inquiries[index],
      ...body,
      updatedAt: new Date().toISOString(),
    };

    payload.stats = calculateStats(payload.inquiries);
    payload.lastUpdated = new Date().toISOString();

    await fs.writeFile(INQUIRIES_PATH, JSON.stringify(payload, null, 2));
    return NextResponse.json(payload.inquiries[index]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update inquiry" }, { status: 500 });
  }
}

function calculateStats(inquiries: Inquiry[]): InquiryStats {
  return {
    total: inquiries.length,
    new: inquiries.filter((i) => i.status === "new").length,
    contacted: inquiries.filter((i) => i.status === "contacted").length,
    quoted: inquiries.filter((i) => i.status === "quoted").length,
    accepted: inquiries.filter((i) => i.status === "accepted").length,
    rejected: inquiries.filter((i) => i.status === "rejected").length,
    converted: inquiries.filter((i) => i.status === "accepted").length,
  };
}
