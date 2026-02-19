import { NextResponse } from "next/server";
import { readProjects, readTasks } from "@/lib/data";

export const GET = async (): Promise<NextResponse> => {
  const [projects, tasks] = await Promise.all([readProjects(), readTasks()]);

  const enriched = projects.map((project) => {
    const projectSlug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const projectTasks = tasks.filter((t) => t.project === projectSlug || t.project === project.id);
    const statusCounts = {
      "not-started": 0,
      "in-progress": 0,
      blocked: 0,
      review: 0,
      complete: 0
    };
    for (const t of projectTasks) {
      if (t.status in statusCounts) {
        statusCounts[t.status as keyof typeof statusCounts]++;
      }
    }

    return {
      ...project,
      taskCount: projectTasks.length,
      statusCounts,
      tasks: projectTasks
    };
  });

  return NextResponse.json({ projects: enriched });
};
