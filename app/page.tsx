import { Activity, CheckCircle2, Clock3, Layers3, ListTodo, Sparkles, Sun, Workflow, Wrench } from "lucide-react";
import { AnimatedSection } from "@/components/dashboard/animated-section";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TASK_COLUMNS } from "@/lib/constants";
import { readAgentStatus, readApprovals, readCalendarEvents, readDirection, readTasks } from "@/lib/data";
import { formatDateTime, statusLabel } from "@/lib/utils";

const DashboardPage = async () => {
  const [tasks, approvals, agentStatus, calendarEvents, direction] = await Promise.all([
    readTasks(),
    readApprovals(),
    readAgentStatus(),
    readCalendarEvents(),
    readDirection()
  ]);

  const counts = TASK_COLUMNS.map((column) => ({
    id: column.id,
    title: column.title,
    count: tasks.filter((task) => task.status === column.id).length
  }));

  const totalTasks = tasks.length;
  const completedTasks = counts.find((entry) => entry.id === "complete")?.count ?? 0;
  const pendingApprovals = approvals.filter((item) => item.status === "pending").length;
  const activeTasks = counts.find((entry) => entry.id === "in-progress")?.count ?? 0;

  const recentActivity = tasks
    .flatMap((task) =>
      task.activity.map((entry) => ({
        ...entry,
        taskTitle: task.title,
        taskId: task.id,
        status: task.status
      }))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 15);

  const upcomingTodoistTasks = calendarEvents
    .filter((event) => event.type === "task")
    .sort((a, b) => new Date(`${a.date}T${a.time ?? "09:00"}:00`).getTime() - new Date(`${b.date}T${b.time ?? "09:00"}:00`).getTime())
    .slice(0, 3);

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
                Live Snapshot
              </Badge>
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Dashboard</h2>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-[15px]">
                Mission health, task velocity, and the latest operator activity in one high-signal command center.
              </p>
            </div>
          </CardHeader>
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
            <CardTitle className="flex items-center gap-2 text-sm"><Clock3 className="h-4 w-4" /> Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <p className="text-3xl font-semibold tracking-tight">{pendingApprovals}</p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-sm"><Wrench className="h-4 w-4" /> Agent Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 p-5 pt-0">
            <Badge variant={agentStatus?.status === "working" ? "info" : "default"}>{agentStatus?.status ?? "offline"}</Badge>
            <p className="text-xs text-muted-foreground">Heartbeat: {agentStatus?.lastHeartbeat ? formatDateTime(agentStatus.lastHeartbeat) : "No heartbeat"}</p>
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
              <CardTitle className="flex items-center gap-2 text-sm">💰 Revenue Initiatives</CardTitle>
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
              {direction.pendingDecisions.length > 0 ? (
                <div>
                  <p className="text-xs font-medium text-amber-400 mb-1">Pending Decisions</p>
                  {direction.pendingDecisions.map((d) => (
                    <p key={d} className="text-xs text-muted-foreground">→ {d}</p>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </AnimatedSection>
      ) : null}

      <AnimatedSection className="grid gap-4 lg:grid-cols-3" delay={0.15}>
        <Card className="border-white/15 lg:col-span-2">
          <CardHeader className="p-6 pb-3">
            <CardTitle className="flex items-center gap-2"><Activity className="h-4 w-4" /> Recent Activity</CardTitle>
            <CardDescription>Last 15 updates across workflows.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-6 pt-1">
            {recentActivity.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border px-3 py-6 text-sm text-muted-foreground">
                No activity yet. Move a task to capture timeline entries.
              </p>
            ) : (
              recentActivity.map((entry) => (
                <div
                  key={`${entry.taskId}-${entry.timestamp}`}
                  className="rounded-xl border border-white/10 bg-muted/20 px-4 py-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-muted/30"
                >
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{entry.taskTitle}</p>
                    <Badge variant={entry.status === "complete" ? "success" : "info"}>{statusLabel(entry.status)}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{entry.action}</p>
                  <p className="mt-1 text-xs text-muted-foreground/90">
                    {entry.by} • {formatDateTime(entry.timestamp)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-white/15">
            <CardHeader className="p-6 pb-3">
              <CardTitle className="flex items-center gap-2"><Sun className="h-4 w-4" /> Today&apos;s Weather</CardTitle>
              <CardDescription>Live weather feed is managed by the agent.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 p-6 pt-1 text-sm text-muted-foreground">
              <p className="text-foreground">Weather feed disconnected.</p>
              <p>Connect a live weather source to populate this panel.</p>
              <p>Last update: {agentStatus?.lastUpdate ? formatDateTime(agentStatus.lastUpdate) : "Not available"}</p>
            </CardContent>
          </Card>

          <Card className="border-white/15">
            <CardHeader className="p-6 pb-3">
              <CardTitle className="flex items-center gap-2"><Workflow className="h-4 w-4" /> Upcoming</CardTitle>
              <CardDescription>Next 3 Todoist tasks due.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 p-6 pt-1 text-sm">
              {upcomingTodoistTasks.length === 0 ? (
                <p className="rounded-md border border-dashed border-border px-3 py-4 text-muted-foreground">
                  No upcoming Todoist tasks in calendar.json.
                </p>
              ) : (
                upcomingTodoistTasks.map((event) => (
                  <div
                    key={`${event.title}-${event.date}`}
                    className="rounded-lg border border-white/10 bg-muted/20 px-3 py-2 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-muted/30"
                  >
                    <p className="font-medium">{event.title}</p>
                    <p className="text-xs text-muted-foreground">Due {formatDateTime(`${event.date}T${event.time ?? "09:00"}:00`)}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </AnimatedSection>

      <AnimatedSection className="grid gap-4 lg:grid-cols-2" delay={0.2}>
        <Card className="border-white/15">
          <CardHeader className="p-6 pb-3">
            <CardTitle className="flex items-center gap-2"><Layers3 className="h-4 w-4" /> Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-6 pt-1 text-sm text-muted-foreground">
            <p>Active tasks: <span className="font-medium text-foreground">{activeTasks}</span></p>
            <p>In review: <span className="font-medium text-foreground">{counts.find((entry) => entry.id === "review")?.count ?? 0}</span></p>
            <p>Backlog depth: <span className="font-medium text-foreground">{counts.find((entry) => entry.id === "not-started")?.count ?? 0}</span></p>
          </CardContent>
        </Card>
        <Card className="border-white/15">
          <CardHeader className="p-6 pb-3">
            <CardTitle>What Astra is working on</CardTitle>
            <CardDescription>Live agent workload snapshot from data/agent-status.json.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-6 pt-1 text-sm text-muted-foreground">
            <p>Name: <span className="font-medium text-foreground">{agentStatus?.name ?? "Astra"}</span></p>
            <p>Model: <span className="font-medium text-foreground">{agentStatus?.model ?? "Not configured"}</span></p>
            <p>Current task: <span className="font-medium text-foreground">{agentStatus?.currentTask ?? "No active assignment"}</span></p>
            <p>Last update: <span className="font-medium text-foreground">{agentStatus?.lastUpdate ? formatDateTime(agentStatus.lastUpdate) : "Not available"}</span></p>
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  );
};

export default DashboardPage;
