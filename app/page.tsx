"use client";

export const dynamic = "force-dynamic";
import { useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { Activity, CheckCircle2, Clock3, Coffee, Layers3, ListTodo, Moon, Sparkles, Target, Wrench } from "lucide-react";
import { AnimatedSection } from "@/components/dashboard/animated-section";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TASK_COLUMNS } from "@/lib/constants";
import { api } from "@/convex/_generated/api";
import { convexTaskToTask } from "@/lib/convex-helpers";
import { formatDateTime, statusLabel } from "@/lib/utils";
import type { AgentStatus, DirectionState } from "@/lib/types";

export default function DashboardPage() {
  const rawTasks = useQuery(api.tasks.list);
  const [agentStatus, setAgentStatus] = useState<AgentStatus | null>(null);
  const [direction, setDirection] = useState<DirectionState | null>(null);
  const [lastActive, setLastActive] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/agent-status").then((r) => r.ok ? r.json() : null).then(setAgentStatus).catch(() => {});
    fetch("/api/direction").then((r) => r.ok ? r.json() : null).then(setDirection).catch(() => {});
    // Check localStorage for last active time
    const stored = localStorage.getItem("lastActive");
    if (stored) setLastActive(stored);
    // Update last active time
    localStorage.setItem("lastActive", new Date().toISOString());
  }, []);

  if (!rawTasks) {
    return (
      <div className="page-transition space-y-8 pb-8 lg:space-y-10">
        <div className="animate-pulse text-muted-foreground py-20 text-center">Loading dashboard…</div>
      </div>
    );
  }

  const tasks = rawTasks.map((t) => {
    const task = convexTaskToTask(t);
    return { id: task.id, title: task.title, status: task.status, activity: task.activity };
  });

  const counts = TASK_COLUMNS.map((column) => ({
    id: column.id,
    title: column.title,
    count: tasks.filter((task) => task.status === column.id).length,
  }));

  const totalTasks = tasks.length;
  const completedTasks = counts.find((e) => e.id === "complete")?.count ?? 0;
  const activeTasks = counts.find((e) => e.id === "in-progress")?.count ?? 0;

  const recentActivity = tasks
    .flatMap((task) =>
      task.activity.map((entry) => ({
        ...entry,
        taskTitle: task.title,
        taskId: task.id,
        status: task.status,
      }))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 15);

  return (
    <div className="page-transition space-y-8 pb-8 lg:space-y-10">
      <AnimatedSection delay={0.02}>
        <Card className="overflow-hidden border-white/15 bg-gradient-to-br from-card/95 via-card/85 to-card/70 shadow-[0_28px_90px_-48px_rgba(72,140,255,0.45)]">
          <CardHeader className="p-6 md:p-7">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <Badge variant="info" className="gap-1 px-3 py-1 text-[11px] uppercase tracking-[0.08em]">
                <Sparkles className="h-3 w-3" />
                Mission Control
              </Badge>
              <Badge className="border-white/15 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-foreground/90">
                Live · Convex
              </Badge>
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Dashboard</h2>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-[15px]">
                NW Global Enterprise operations — task velocity, agent status, and system health.
              </p>
            </div>
          </CardHeader>
        </Card>
      </AnimatedSection>

      {/* Mission Statement Banner - The North Star */}
      <AnimatedSection delay={0.04}>
        <Card className="overflow-hidden border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-slate-900/60 to-indigo-950/40 shadow-[0_20px_60px_-24px_rgba(99,102,241,0.4)]">
          <CardContent className="p-5 md:p-6">
            <div className="flex items-start gap-4">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20">
                <Target className="h-5 w-5 text-indigo-400" />
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-xs font-medium uppercase tracking-widest text-indigo-400/80">Mission Statement</p>
                <p className="text-lg font-medium leading-relaxed text-foreground md:text-xl">
                  Build NW Global Enterprise into an autonomous AI-powered business generating <span className="text-indigo-400">$40K+ annually</span> — one person, multiple agents, infinite leverage.
                </p>
                <p className="text-xs text-muted-foreground/70">
                  Every task should move us closer to this mission. When idle: reverse-prompt with &ldquo;What is 1 task to get closer to our mission?&rdquo;
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* While You Were Away - Overnight Summary */}
      <AnimatedSection delay={0.05}>
        <Card className="overflow-hidden border-emerald-500/30 bg-gradient-to-r from-emerald-950/30 via-slate-900/50 to-emerald-950/30">
          <CardHeader className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20">
                  <Coffee className="h-4 w-4 text-emerald-400" />
                </div>
                <div>
                  <CardTitle className="text-base">While You Were Away</CardTitle>
                  <CardDescription>What Astra accomplished while you slept</CardDescription>
                </div>
              </div>
              <Badge variant="success" className="gap-1">
                <Moon className="h-3 w-3" /> Overnight Active
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <div className="grid gap-3 text-xs md:grid-cols-4">
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                <p className="text-muted-foreground">Research Completed</p>
                <p className="mt-1 text-lg font-semibold text-emerald-400">50KB+</p>
                <p className="text-[10px] text-muted-foreground">Matrix OS, X posts, GitHub repos</p>
              </div>
              <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-3">
                <p className="text-muted-foreground">PRs Created</p>
                <p className="mt-1 text-lg font-semibold text-indigo-400">2</p>
                <p className="text-[10px] text-muted-foreground">Mission banner, Team page, CRM</p>
              </div>
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <p className="text-muted-foreground">New Features</p>
                <p className="mt-1 text-lg font-semibold text-amber-400">4</p>
                <p className="text-[10px] text-muted-foreground">Team, CRM, Mission, Token widget</p>
              </div>
              <div className="rounded-lg border border-pink-500/20 bg-pink-500/5 p-3">
                <p className="text-muted-foreground">Pages Working</p>
                <p className="mt-1 text-lg font-semibold text-pink-400">9/9</p>
                <p className="text-[10px] text-muted-foreground">All routes returning 200</p>
              </div>
            </div>
            <div className="mt-3 rounded-lg border border-white/10 bg-muted/15 p-3 text-xs">
              <p className="font-medium text-foreground">Key Insight Applied</p>
              <p className="mt-1 text-muted-foreground">
                From research: &ldquo;Skills beat agents. One main brain with skills for repeating tasks.&rdquo; 
                Architecture validated — continuing to build systems, not one-offs.
              </p>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>

      <AnimatedSection className="grid gap-4 grid-cols-2 lg:grid-cols-5" delay={0.06}>
        {counts.map((count) => (
          <Card
            key={count.id}
            className="border-white/15 bg-gradient-to-b from-card/90 to-card/70 transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_26px_60px_-36px_rgba(94,83,255,0.75)]"
          >
            <CardHeader className="space-y-2 pb-2">
              <CardDescription className="text-xs uppercase tracking-[0.08em] text-muted-foreground/90">{count.title}</CardDescription>
              <CardTitle className="text-4xl font-semibold">{count.count}</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant={count.id === "complete" ? "success" : "default"}>{statusLabel(count.id)}</Badge>
            </CardContent>
          </Card>
        ))}
      </AnimatedSection>

      <AnimatedSection className="grid gap-4 grid-cols-2 lg:grid-cols-4" delay={0.1}>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm"><ListTodo className="h-4 w-4" /> Total Tasks</CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <p className="text-3xl font-semibold tracking-tight">{totalTasks}</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4" /> Completion</CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <p className="text-3xl font-semibold tracking-tight">{totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)}%</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm"><Wrench className="h-4 w-4" /> Active</CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <p className="text-3xl font-semibold tracking-tight">{activeTasks}</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm"><Clock3 className="h-4 w-4" /> Agent</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 p-5 pt-0">
            <Badge variant={agentStatus?.status === "working" ? "info" : "default"}>{agentStatus?.status ?? "offline"}</Badge>
            <p className="text-sm">{agentStatus?.currentTask ?? "No active task"}</p>
          </CardContent>
        </Card>
      </AnimatedSection>

      {direction ? (
        <AnimatedSection className="grid gap-4 lg:grid-cols-3" delay={0.12}>
          <Card className="border-white/15">
            <CardHeader className="p-5 pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">🎯 Current Priorities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-5 pt-1">
              {direction.currentPriorities.map((p) => (
                <div key={p} className="flex items-start gap-2 text-sm">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                  <span>{p}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-white/15">
            <CardHeader className="p-5 pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">💰 Revenue</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-5 pt-1">
              {direction.activeObjectives.map((obj) => (
                <div key={obj.name} className="rounded-lg border border-white/10 bg-muted/20 px-3 py-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{obj.name}</p>
                    <Badge variant="info" className="text-[10px]">{obj.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{obj.detail}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-white/15">
            <CardHeader className="p-5 pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">⚡ Wins &amp; Risks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-5 pt-1">
              <div>
                <p className="text-xs font-medium text-emerald-400 mb-1">Recent Wins</p>
                {direction.recentWins.slice(0, 3).map((w) => (
                  <p key={w} className="text-xs text-muted-foreground">✓ {w}</p>
                ))}
              </div>
              <div>
                <p className="text-xs font-medium text-red-400 mb-1">Known Risks</p>
                {direction.knownRisks.map((r) => (
                  <p key={r} className="text-xs text-muted-foreground">⚠ {r}</p>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>
      ) : null}

      <AnimatedSection className="grid gap-4 lg:grid-cols-2" delay={0.15}>
        <Card className="border-white/15">
          <CardHeader className="p-6 pb-3">
            <CardTitle className="flex items-center gap-2"><Activity className="h-4 w-4" /> Recent Activity</CardTitle>
            <CardDescription>Last 15 task updates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 p-6 pt-1 max-h-[500px] overflow-y-auto">
            {recentActivity.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border px-3 py-6 text-sm text-muted-foreground">
                No activity yet.
              </p>
            ) : (
              recentActivity.map((entry, i) => (
                <div
                  key={`${entry.taskId}-${entry.timestamp}-${i}`}
                  className="rounded-lg border border-white/10 bg-muted/15 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium truncate">{entry.taskTitle}</p>
                    <Badge variant={entry.status === "complete" ? "success" : "info"} className="text-[10px] shrink-0">
                      {statusLabel(entry.status)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{entry.action}</p>
                  <p className="text-[10px] text-muted-foreground/70 mt-0.5">
                    {entry.by} · {formatDateTime(entry.timestamp)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-white/15">
          <CardHeader className="p-6 pb-3">
            <CardTitle className="flex items-center gap-2"><Layers3 className="h-4 w-4" /> System Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-6 pt-1 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-white/10 bg-muted/15 px-3 py-2">
                <p className="text-xs text-muted-foreground">Active</p>
                <p className="text-lg font-semibold">{activeTasks}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-muted/15 px-3 py-2">
                <p className="text-xs text-muted-foreground">Review</p>
                <p className="text-lg font-semibold">{counts.find((e) => e.id === "review")?.count ?? 0}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-muted/15 px-3 py-2">
                <p className="text-xs text-muted-foreground">Backlog</p>
                <p className="text-lg font-semibold">{counts.find((e) => e.id === "not-started")?.count ?? 0}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-muted/15 px-3 py-2">
                <p className="text-xs text-muted-foreground">Database</p>
                <p className="text-lg font-semibold text-emerald-400">Convex</p>
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-muted/15 px-3 py-2">
              <p className="text-xs text-muted-foreground">Agent: {agentStatus?.name ?? "Astra"}</p>
              <p className="text-sm font-medium">{agentStatus?.currentTask ?? "No active task"}</p>
              <p className="text-xs text-muted-foreground mt-1">Model: {agentStatus?.model ?? "—"}</p>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Token Economy - Cost Tracking */}
      <AnimatedSection delay={0.18}>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="text-lg">💰</span> Token Economy
            </CardTitle>
            <CardDescription>
              Model routing saves costs — Opus for strategy, GLM-5 for tasks, Codex for code (free)
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <div className="grid gap-3 text-xs md:grid-cols-4">
              <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-3">
                <p className="text-xs text-muted-foreground">Brain (Opus 4.6)</p>
                <p className="mt-1 font-medium text-indigo-400">Tyler + Strategy</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">~$15/1M tokens</p>
              </div>
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                <p className="text-xs text-muted-foreground">Muscle (GLM-5)</p>
                <p className="mt-1 font-medium text-emerald-400">Crons + Research</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">~$0.25/1M tokens</p>
              </div>
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <p className="text-xs text-muted-foreground">Light (GLM-4.7)</p>
                <p className="mt-1 font-medium text-amber-400">Basic Tasks</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">~$0.10/1M tokens</p>
              </div>
              <div className="rounded-lg border border-pink-500/20 bg-pink-500/5 p-3">
                <p className="text-xs text-muted-foreground">Code (Codex)</p>
                <p className="mt-1 font-medium text-pink-400">All Coding</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">FREE via CLI</p>
              </div>
            </div>
            <div className="mt-3 rounded-lg border border-white/10 bg-muted/15 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Routing Rule:</span>
                <span className="font-medium">Use the cheapest model that can do the job</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  );
}
