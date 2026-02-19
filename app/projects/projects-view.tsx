"use client";

import { useState } from "react";
import { X, CheckCircle, Circle, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Project, Task, TaskStatus } from "@/lib/types";
import { formatDateTime, statusLabel } from "@/lib/utils";

type ProjectWithTasks = Project & { matchedTasks: Task[]; criteriaProgress: number };

const STATUS_COLORS: Record<TaskStatus, string> = {
  "not-started": "bg-zinc-600",
  "in-progress": "bg-blue-500",
  blocked: "bg-red-500",
  review: "bg-amber-500",
  complete: "bg-emerald-500",
  killed: "bg-gray-500"
};

const projectSlug = (name: string): string =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * Calculate project progress based on Definition of Done criteria, NOT task count.
 * Each numbered item in definitionOfDone counts as a criterion.
 * We check completion_evidence across tasks to see which criteria are met.
 */
function calculateCriteriaProgress(project: Project, tasks: Task[]): number {
  const dod = project.definitionOfDone || "";
  // Extract numbered criteria: "1) ...", "2) ...", etc
  const criteria = dod.split(/\d+\)\s*/).filter(s => s.trim().length > 0);
  if (criteria.length === 0) {
    // Fallback: if no structured criteria, use task completion ratio
    if (tasks.length === 0) return 0;
    const done = tasks.filter(t => t.status === "complete").length;
    return Math.round((done / tasks.length) * 100);
  }
  
  // Check each criterion against task evidence and completion
  const allEvidence = tasks
    .filter(t => t.completionEvidence)
    .map(t => (t.completionEvidence || "").toLowerCase())
    .join(" ");
  const allTitles = tasks
    .filter(t => t.status === "complete")
    .map(t => t.title.toLowerCase())
    .join(" ");
  const combined = allEvidence + " " + allTitles;
  
  let met = 0;
  for (const criterion of criteria) {
    const words = criterion.toLowerCase().trim().split(/\s+/).slice(0, 4);
    // Simple heuristic: if key words from criterion appear in evidence
    const keyWordMatches = words.filter(w => w.length > 3 && combined.includes(w));
    if (keyWordMatches.length >= Math.min(2, words.filter(w => w.length > 3).length)) {
      met++;
    }
  }
  
  return Math.round((met / criteria.length) * 100);
}

export const ProjectsView = ({ projects, tasks }: { projects: Project[]; tasks: Task[] }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const enriched: ProjectWithTasks[] = projects.map((p) => {
    const slug = projectSlug(p.name);
    const matchedTasks = tasks.filter((t) => t.project === slug || t.project === p.id);
    const criteriaProgress = calculateCriteriaProgress(p, matchedTasks);
    return { ...p, matchedTasks, criteriaProgress };
  });

  const selected = enriched.find((p) => p.id === selectedId) ?? null;

  const getStatusCounts = (projectTasks: Task[]) => {
    const counts: Record<TaskStatus, number> = {
      "not-started": 0, "in-progress": 0, blocked: 0, review: 0, complete: 0, killed: 0
    };
    for (const t of projectTasks) {
      if (t.status in counts) counts[t.status]++;
    }
    return counts;
  };

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {enriched.map((project) => {
          const counts = getStatusCounts(project.matchedTasks);
          const progress = project.criteriaProgress;
          const progressColor = progress >= 80 ? "bg-emerald-500" : progress >= 50 ? "bg-amber-500" : progress >= 20 ? "bg-blue-500" : "bg-zinc-500";

          return (
            <Card
              key={project.id}
              className="cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-glow"
              onClick={() => setSelectedId(project.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <p className="mt-1 text-xs text-muted-foreground">Owner: {project.owner}</p>
                  </div>
                  <Badge variant={project.status === "active" ? "info" : project.status === "complete" ? "success" : "default"}>
                    {project.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-2">{project.description}</p>

                {/* Progress bar — based on completion criteria, NOT task count */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Criteria Progress</span>
                    <span className="font-medium">{progress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted/30">
                    <div
                      className={`h-full rounded-full ${progressColor} transition-all duration-500`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground/60">Based on Definition of Done criteria, not task count</p>
                </div>

                {/* Status breakdown */}
                <div className="flex flex-wrap gap-2">
                  {(Object.entries(counts) as [TaskStatus, number][]).map(([status, count]) =>
                    count > 0 ? (
                      <div key={status} className="flex items-center gap-1.5">
                        <div className={`h-2 w-2 rounded-full ${STATUS_COLORS[status]}`} />
                        <span className="text-xs text-muted-foreground">
                          {count} {statusLabel(status).toLowerCase()}
                        </span>
                      </div>
                    ) : null
                  )}
                  {project.matchedTasks.length === 0 ? (
                    <span className="text-xs text-muted-foreground">No tasks yet</span>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detail panel */}
      {selected ? (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedId(null)}>
          <aside
            className="absolute inset-y-0 right-0 w-full max-w-3xl overflow-y-auto border-l border-border bg-background p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-xl font-semibold">{selected.name}</h3>
                <p className="text-xs text-muted-foreground">
                  Owner: {selected.owner} · Updated {formatDateTime(selected.updatedAt)}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              <Badge variant={selected.status === "active" ? "info" : selected.status === "complete" ? "success" : "default"}>
                {selected.status}
              </Badge>
              <Badge variant="default">{selected.criteriaProgress}% criteria met</Badge>
            </div>

            <section className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                <p className="mt-1 text-sm">{selected.description}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Completion Criteria</h4>
                <p className="mt-1 text-sm whitespace-pre-line">{selected.completionCriteria}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle className="h-3.5 w-3.5" /> Definition of Done
                </h4>
                <p className="mt-1 text-sm whitespace-pre-line">{selected.definitionOfDone}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Strategic Relevance</h4>
                <p className="mt-1 text-sm">{selected.strategicRelevance}</p>
              </div>

              {selected.revenueOrLeverage ? (
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground">Revenue / Leverage</h4>
                  <p className="mt-1 text-sm">{selected.revenueOrLeverage}</p>
                </div>
              ) : null}

              {selected.risks && selected.risks.length > 0 ? (
                <div>
                  <h4 className="text-sm font-medium text-red-400 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5" /> Risks
                  </h4>
                  <ul className="mt-1 space-y-1">
                    {selected.risks.map((risk) => (
                      <li key={risk} className="text-sm text-red-300">• {risk}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            {/* Tasks section */}
            <section className="mt-6 space-y-3">
              <h4 className="text-sm font-medium">Tasks ({selected.matchedTasks.length})</h4>
              {selected.matchedTasks.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                  No tasks associated with this project yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {selected.matchedTasks
                    .sort((a, b) => {
                      const order: Record<TaskStatus, number> = { "in-progress": 0, blocked: 1, review: 2, "not-started": 3, complete: 4, killed: 5 };
                      return (order[a.status] ?? 6) - (order[b.status] ?? 6);
                    })
                    .map((task) => (
                      <div key={task.id} className="rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2">
                            {task.status === "complete" ? (
                              <CheckCircle className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0" />
                            ) : (
                              <Circle className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
                            )}
                            <div>
                              <p className="text-sm font-medium">{task.title}</p>
                              {task.completionCriteria && (
                                <p className="mt-0.5 text-xs text-muted-foreground/70">✓ {task.completionCriteria.slice(0, 100)}</p>
                              )}
                            </div>
                          </div>
                          <Badge
                            variant={task.status === "complete" ? "success" : task.status === "blocked" ? "danger" : task.status === "in-progress" ? "info" : "default"}
                            className="shrink-0 text-[10px]"
                          >
                            {statusLabel(task.status)}
                          </Badge>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </section>
          </aside>
        </div>
      ) : null}
    </>
  );
};
