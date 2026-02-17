import { Activity, CheckCircle2, Clock3, Layers3, ListTodo, Sun, Workflow, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TASK_COLUMNS } from "@/lib/constants";
import { readAgentStatus, readApprovals, readCalendarEvents, readTasks } from "@/lib/data";
import { formatDateTime, statusLabel } from "@/lib/utils";

const DashboardPage = async () => {
  const [tasks, approvals, agentStatus, calendarEvents] = await Promise.all([
    readTasks(),
    readApprovals(),
    readAgentStatus(),
    readCalendarEvents()
  ]);

  const counts = TASK_COLUMNS.map((column) => ({
    id: column.id,
    title: column.title,
    count: tasks.filter((task) => task.status === column.id).length
  }));

  const totalTasks = tasks.length;
  const completedTasks = counts.find((entry) => entry.id === "done")?.count ?? 0;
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
    <div className="space-y-6 page-transition">
      <section className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">Dashboard</h2>
        <p className="text-sm text-muted-foreground">Mission health, task velocity, and latest operator activity.</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {counts.map((count) => (
          <Card key={count.id} className="transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40">
            <CardHeader className="pb-2">
              <CardDescription>{count.title}</CardDescription>
              <CardTitle className="text-3xl">{count.count}</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant={count.id === "done" ? "success" : "default"}>{statusLabel(count.id)}</Badge>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-4">
        <Card className="transition-all duration-200 hover:border-primary/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm"><ListTodo className="h-4 w-4" /> Total Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{totalTasks}</p>
          </CardContent>
        </Card>
        <Card className="transition-all duration-200 hover:border-primary/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4" /> Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)}%</p>
          </CardContent>
        </Card>
        <Card className="transition-all duration-200 hover:border-primary/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm"><Clock3 className="h-4 w-4" /> Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{pendingApprovals}</p>
          </CardContent>
        </Card>
        <Card className="transition-all duration-200 hover:border-primary/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm"><Wrench className="h-4 w-4" /> Agent Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Badge variant={agentStatus?.status === "working" ? "info" : "default"}>{agentStatus?.status ?? "offline"}</Badge>
            <p className="text-xs text-muted-foreground">Heartbeat: {agentStatus?.lastHeartbeat ? formatDateTime(agentStatus.lastHeartbeat) : "No heartbeat"}</p>
            <p className="text-sm">{agentStatus?.currentTask ?? "No active task"}</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2 transition-all duration-200 hover:border-primary/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Activity className="h-4 w-4" /> Recent Activity</CardTitle>
            <CardDescription>Last 15 updates across workflows.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivity.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border px-3 py-6 text-sm text-muted-foreground">
                No activity yet. Move a task to capture timeline entries.
              </p>
            ) : (
              recentActivity.map((entry) => (
                <div key={`${entry.taskId}-${entry.timestamp}`} className="rounded-lg border border-border/70 bg-muted/25 px-3 py-3">
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{entry.taskTitle}</p>
                    <Badge variant={entry.status === "done" ? "success" : "info"}>{statusLabel(entry.status)}</Badge>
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
          <Card className="transition-all duration-200 hover:border-primary/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Sun className="h-4 w-4" /> Today&apos;s Weather</CardTitle>
              <CardDescription>Weather snapshot card (agent updates this live).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p className="text-foreground">72°F • Partly cloudy</p>
              <p>Wind 8mph • Humidity 47%</p>
              <p>Agent will refresh this card from live weather API.</p>
            </CardContent>
          </Card>

          <Card className="transition-all duration-200 hover:border-primary/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Workflow className="h-4 w-4" /> Upcoming</CardTitle>
              <CardDescription>Next 3 Todoist tasks due.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {upcomingTodoistTasks.length === 0 ? (
                <p className="rounded-md border border-dashed border-border px-3 py-4 text-muted-foreground">
                  No upcoming Todoist tasks in calendar.json.
                </p>
              ) : (
                upcomingTodoistTasks.map((event) => (
                  <div key={`${event.title}-${event.date}`} className="rounded-md border border-border/70 px-3 py-2">
                    <p className="font-medium">{event.title}</p>
                    <p className="text-xs text-muted-foreground">Due {formatDateTime(`${event.date}T${event.time ?? "09:00"}:00`)}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="transition-all duration-200 hover:border-primary/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Layers3 className="h-4 w-4" /> Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>Active tasks: <span className="font-medium text-foreground">{activeTasks}</span></p>
            <p>In review: <span className="font-medium text-foreground">{counts.find((entry) => entry.id === "review")?.count ?? 0}</span></p>
            <p>Backlog depth: <span className="font-medium text-foreground">{counts.find((entry) => entry.id === "backlog")?.count ?? 0}</span></p>
          </CardContent>
        </Card>
        <Card className="transition-all duration-200 hover:border-primary/40">
          <CardHeader>
            <CardTitle>What Astra is working on</CardTitle>
            <CardDescription>Live agent workload snapshot from data/agent-status.json.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>Name: <span className="font-medium text-foreground">{agentStatus?.name ?? "Astra"}</span></p>
            <p>Model: <span className="font-medium text-foreground">{agentStatus?.model ?? "Not configured"}</span></p>
            <p>Current task: <span className="font-medium text-foreground">{agentStatus?.currentTask ?? "No active assignment"}</span></p>
            <p>Last update: <span className="font-medium text-foreground">{agentStatus?.lastUpdate ? formatDateTime(agentStatus.lastUpdate) : "Not available"}</span></p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default DashboardPage;
