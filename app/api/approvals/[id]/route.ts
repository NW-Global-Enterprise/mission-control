import { NextResponse } from "next/server";
import { readApprovals, updateApprovalStatus } from "@/lib/data";

type ApprovalPatchBody = {
  status?: "approved" | "rejected";
};

export const GET = async (_request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> => {
  const { id } = await params;
  const items = await readApprovals();
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return NextResponse.json({ error: "approval item not found" }, { status: 404 });
  }

  return NextResponse.json({ item });
};

export const PATCH = async (
  request: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> => {
  const { id } = await params;
  const body = (await request.json()) as ApprovalPatchBody;

  if (!body.status || (body.status !== "approved" && body.status !== "rejected")) {
    return NextResponse.json({ error: "invalid status" }, { status: 400 });
  }

  const item = await updateApprovalStatus(id, body.status);

  if (!item) {
    return NextResponse.json({ error: "approval item not found" }, { status: 404 });
  }

  return NextResponse.json({ item });
};
