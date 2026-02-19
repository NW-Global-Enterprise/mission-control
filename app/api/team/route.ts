import { NextResponse } from "next/server";
import { readTeamMembers, readTasks } from "@/lib/data";

export const GET = async (): Promise<NextResponse> => {
  const [members, tasks] = await Promise.all([readTeamMembers(), readTasks()]);

  const enriched = members.map((member) => {
    const inProgress = tasks.filter(
      (t) => t.status === "in-progress" && t.owner === member.id
    );
    return {
      ...member,
      currentTasks: inProgress.map((t) => ({ id: t.id, title: t.title }))
    };
  });

  return NextResponse.json({ members: enriched });
};
