import { NextResponse } from "next/server";
import { getSearchResults } from "@/lib/data";

export const GET = async (request: Request): Promise<NextResponse> => {
  const url = new URL(request.url);
  const query = url.searchParams.get("q") ?? "";
  const results = await getSearchResults(query);
  return NextResponse.json({ results });
};
