import { NextResponse } from "next/server";
import { readAllActivity } from "@/lib/data";

export const GET = async (): Promise<NextResponse> => {
  const events = await readAllActivity();
  return NextResponse.json({ events });
};
