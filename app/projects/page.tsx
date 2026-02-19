"use client";

export const dynamic = "force-dynamic";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ProjectsView } from "./projects-view";
import { convexTaskToTask, convexProjectToProject } from "@/lib/convex-helpers";

export default function ProjectsPage() {
  const rawProjects = useQuery(api.projects.list);
  const rawTasks = useQuery(api.tasks.list);

  if (!rawProjects || !rawTasks) {
    return (
      <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 lg:px-8">
        <div className="animate-pulse text-muted-foreground py-20 text-center">Loading projects…</div>
      </main>
    );
  }

  const projects = rawProjects.map(convexProjectToProject);
  const tasks = rawTasks.map(convexTaskToTask);

  return (
    <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 lg:px-8">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">Projects</h2>
        <p className="text-sm text-muted-foreground">Strategic initiatives with completion criteria tracking</p>
      </div>
      <ProjectsView projects={projects} tasks={tasks} />
    </main>
  );
}
