"use client";

import { formatDistanceToNow } from "date-fns";
import { Activity, Loader2, RefreshCw, Sparkles, Users, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TASK_COLUMNS } from "@/lib/constants";
import type { Project, Task, TaskStatus } from "@/lib/types";
import { cn, formatDateTime, statusLabel } from "@/lib/utils";

type CreateTaskInput = {
  title: string;
  description: string;
  project: string;
  owner: Task["owner"];
  priority: Task["priority"];
  status: TaskStatus;
  tags: string[];
  completionCriteria: string;
  outputLocation?: string;
  reviewers?: string[];
  dueDate?: string;
};

const parseCommaList = (value: string): string[] =>
  value
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

const parseReviewers = (value: string): Task["owner"][] =>
  parseCommaList(value)
    .map((reviewer) => reviewer.toLowerCase())
    .filter((reviewer): reviewer is Task["owner"] => reviewer === "astra" || reviewer === "tyler");

const priorityClassMap: Record<Task["priority"], string> = {
  critical: "border-danger/40 bg-danger/15 text-red-300",
  high: "border-orange-400/35 bg-orange-500/15 text-orange-300",
  medium: "border-warning/35 bg-warning/15 text-amber-300",
  low: "border-border bg-muted/70 text-slate-300"
};

const ownerClassMap: Record<Task["owner"], string> = {
  astra: "border-violet-400/30 bg-violet-500/20 text-violet-200",
  tyler: "border-blue-400/30 bg-blue-500/20 text-blue-200"
};

const inputClassName =
  "h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

export const KanbanBoard = ({ initialTasks, focusTaskId }: { initialTasks: Task[]; focusTaskId?: string }) => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(focusTaskId ?? null);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingTaskId, setSavingTaskId] = useState<string | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [savingDetails, setSavingDetails] = useState(false);
  const [creating, setCreating] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newProject, setNewProject] = useState("");
  const [newOwner, setNewOwner] = useState<"" | Task["owner"]>("");
  const [newPriority, setNewPriority] = useState<"" | Task["priority"]>("");
  const [newStatus, setNewStatus] = useState<TaskStatus>("not-started");
  const [newTags, setNewTags] = useState("");
  const [newCompletionCriteria, setNewCompletionCriteria] = useState("");
  const [newOutputLocation, setNewOutputLocation] = useState("");
  const [newReviewers, setNewReviewers] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [descriptionDraft, setDescriptionDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const loadProjects = async () => {
      setProjectsLoading(true);
      try {
        const response = await fetch("/api/projects");
        if (response.ok) {
          const payload = (await response.json()) as { projects: Project[] };
          setProjects(payload.projects ?? []);
        }
      } catch {
        setError("Could not load projects.");
      } finally {
        setProjectsLoading(false);
      }
    };

    void loadProjects();
  }, []);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      setIsRefreshing(true);
      try {
        const response = await fetch("/api/tasks");
        if (response.ok) {
          const data = (await response.json()) as { tasks: Task[] };
          setTasks(data.tasks);
          setLastRefresh(new Date());
        }
      } catch {
        // Silent fail on background refresh
      } finally {
        setIsRefreshing(false);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const manualRefresh = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/tasks");
      if (response.ok) {
        const data = (await response.json()) as { tasks: Task[] };
        setTasks(data.tasks);
        setLastRefresh(new Date());
      }
    } catch {
      setError("Could not refresh tasks.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const groupedTasks = useMemo(
    () =>
      TASK_COLUMNS.map((column) => {
        const columnTasks = tasks
          .filter((task) => task.status === column.id)
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        return {
          ...column,
          tasks: column.id === "complete" ? columnTasks.slice(0, 10) : columnTasks,
          totalCount: columnTasks.length
        };
      }),
    [tasks]
  );

  const selectedTask = tasks.find((task) => task.id === selectedTaskId) ?? null;
  const activeNowTaskId = useMemo(() => {
    const inProgress = tasks
      .filter((task) => task.status === "in-progress")
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    return inProgress[0]?.id ?? null;
  }, [tasks]);

  const onDropToColumn = async (status: TaskStatus): Promise<void> => {
    if (!dragTaskId) {
      return;
    }

    const originalTasks = tasks;
    const movedTask = tasks.find((task) => task.id === dragTaskId);

    if (!movedTask || movedTask.status === status) {
      setDragTaskId(null);
      return;
    }

    const optimisticTasks = tasks.map((task) =>
      task.id === dragTaskId ? { ...task, status, updatedAt: new Date().toISOString() } : task
    );

    setTasks(optimisticTasks);
    setSavingTaskId(dragTaskId);
    setError(null);

    try {
      const response = await fetch(`/api/tasks/${dragTaskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        throw new Error("Unable to move task");
      }

      const payload = (await response.json()) as { task: Task };
      setTasks((currentTasks) => currentTasks.map((task) => (task.id === payload.task.id ? payload.task : task)));
    } catch {
      setTasks(originalTasks);
      setError("Could not move task. Try again.");
    } finally {
      setSavingTaskId(null);
      setDragTaskId(null);
    }
  };

  const onCreateTask = async (): Promise<void> => {
    const reviewers = parseReviewers(newReviewers);
    const payload: CreateTaskInput = {
      title: newTitle.trim(),
      description: newDescription.trim(),
      project: newProject,
      owner: newOwner as Task["owner"],
      priority: newPriority as Task["priority"],
      status: newStatus,
      tags: parseCommaList(newTags),
      completionCriteria: newCompletionCriteria.trim(),
      outputLocation: newOutputLocation.trim() || undefined,
      reviewers: reviewers.length > 0 ? reviewers : undefined,
      dueDate: newDueDate || undefined
    };

    if (!payload.title || !payload.description || !payload.project || !payload.owner || !payload.priority || !payload.completionCriteria) {
      setError("Title, description, project, owner, priority, and completion criteria are required.");
      return;
    }

    setCreating(true);
    setError(null);

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Unable to create task");
      }

      const result = (await response.json()) as { task: Task };
      setTasks((currentTasks) => [result.task, ...currentTasks]);
      setNewTitle("");
      setNewDescription("");
      setNewProject("");
      setNewOwner("");
      setNewPriority("");
      setNewStatus("not-started");
      setNewTags("");
      setNewCompletionCriteria("");
      setNewOutputLocation("");
      setNewReviewers("");
      setNewDueDate("");
      setSelectedTaskId(result.task.id);
      setDescriptionDraft(result.task.description);
      setIsCreateOpen(false);
    } catch {
      setError("Could not create task. Try again.");
    } finally {
      setCreating(false);
    }
  };

  const onGenerateTask = async (): Promise<void> => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch("/api/generate-task", { method: "POST" });
      if (!response.ok) throw new Error("Generation failed");
      const result = (await response.json()) as { task: Task };
      setTasks((currentTasks) => [result.task, ...currentTasks]);
      setSelectedTaskId(result.task.id);
      setDescriptionDraft(result.task.description);
    } catch {
      setError("Could not generate task. Try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const onDeleteTask = async (taskId: string): Promise<void> => {
    const originalTasks = tasks;
    setDeletingTaskId(taskId);
    setError(null);
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));

    try {
      const response = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });

      if (!response.ok) {
        throw new Error("Unable to delete task");
      }

      if (selectedTaskId === taskId) {
        setSelectedTaskId(null);
      }
    } catch {
      setTasks(originalTasks);
      setError("Could not delete task. Try again.");
    } finally {
      setDeletingTaskId(null);
    }
  };

  const refreshSelectedTask = (task: Task): void => {
    setTasks((currentTasks) => currentTasks.map((item) => (item.id === task.id ? task : item)));
    setDescriptionDraft(task.description);
  };

  const onSaveDescription = async (): Promise<void> => {
    if (!selectedTask) {
      return;
    }

    const nextDescription = descriptionDraft.trim();
    if (!nextDescription) {
      setError("Description cannot be empty.");
      return;
    }

    setSavingDetails(true);
    setError(null);

    try {
      const response = await fetch(`/api/tasks/${selectedTask.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: nextDescription })
      });

      if (!response.ok) {
        throw new Error("Unable to save description");
      }

      const payload = (await response.json()) as { task: Task };
      refreshSelectedTask(payload.task);
    } catch {
      setError("Could not save description.");
    } finally {
      setSavingDetails(false);
    }
  };

  const onAddNote = async (): Promise<void> => {
    if (!selectedTask || !noteDraft.trim()) {
      return;
    }

    setSavingDetails(true);
    setError(null);

    try {
      const response = await fetch(`/api/tasks/${selectedTask.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: noteDraft.trim() })
      });

      if (!response.ok) {
        throw new Error("Unable to add note");
      }

      const payload = (await response.json()) as { task: Task };
      refreshSelectedTask(payload.task);
      setNoteDraft("");
    } catch {
      setError("Could not add note.");
    } finally {
      setSavingDetails(false);
    }
  };

  const inProgressTasks = tasks.filter((t) => t.status === "in-progress");
  const activeAgents = [...new Set(inProgressTasks.map((t) => t.owner))];
  const inProgressByOwner = inProgressTasks.reduce(
    (acc, t) => {
      acc[t.owner] = (acc[t.owner] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <>
      <div className="space-y-5 page-transition">
        {/* Live Status Bar */}
        <Card className="border-white/10 bg-gradient-to-r from-violet-950/30 to-indigo-950/30">
          <CardContent className="flex items-center justify-between gap-4 px-5 py-3">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
                <span className="text-sm font-medium">Live</span>
              </div>

              <div className="h-4 w-px bg-white/20" />

              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Active:</span>
                {activeAgents.length === 0 ? (
                  <span className="text-sm text-muted-foreground italic">None</span>
                ) : (
                  activeAgents.map((agent) => (
                    <Badge key={agent} className={cn("text-[10px] font-semibold capitalize", ownerClassMap[agent as Task["owner"]])}>
                      {agent} ({inProgressByOwner[agent]})
                    </Badge>
                  ))
                )}
              </div>

              <div className="h-4 w-px bg-white/20" />

              <div className="flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {inProgressTasks.length} task{inProgressTasks.length !== 1 ? "s" : ""} in progress
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground">
                Updated {formatDistanceToNow(lastRefresh, { addSuffix: true })}
              </span>
              <Button variant="ghost" size="sm" onClick={() => void manualRefresh()} disabled={isRefreshing}>
                {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Kanban Board</h2>
              <p className="text-sm text-muted-foreground">Create a new task, then drag it to the right lane.</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => void onGenerateTask()} disabled={isGenerating} variant="outline" className="gap-2 border-primary/40 text-primary hover:bg-primary/10">
                {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {isGenerating ? "Generating…" : "Generate Mission Task"}
              </Button>
              <Button onClick={() => setIsCreateOpen(true)}>Create Task</Button>
            </div>
          </CardContent>
        </Card>

        {error ? (
          <p className="rounded-lg border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-red-300">{error}</p>
        ) : null}

        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
          {groupedTasks.map((column) => (
            <Card
              key={column.id}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => void onDropToColumn(column.id)}
              className="min-h-[420px]"
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{column.title}</CardTitle>
                  <Badge variant={column.id === "complete" ? "success" : column.id === "blocked" ? "danger" : "default"}>{column.totalCount}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {column.tasks.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">
                    No tasks in {column.title.toLowerCase()}. Create one above to get started.
                  </div>
                ) : null}

                {column.tasks.map((task) => {
                  const isSaving = savingTaskId === task.id;
                  const isDeleting = deletingTaskId === task.id;
                  const priority = task.priority ?? "low";
                  const isActiveNow = task.id === activeNowTaskId;

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => setDragTaskId(task.id)}
                      className={cn(
                        "rounded-xl border border-border/80 bg-background/65 p-3.5 transition-all duration-300",
                        "hover:-translate-y-0.5 hover:border-primary/60 hover:bg-background/80 hover:shadow-[0_14px_36px_-20px_rgba(116,106,255,0.72)]",
                        isActiveNow ? "border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_20px_rgba(52,211,153,0.15)]" : ""
                      )}
                    >
                      <button
                        type="button"
                        className="w-full text-left"
                        onClick={() => {
                          setSelectedTaskId(task.id);
                          setDescriptionDraft(task.description);
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium leading-tight">{task.title}</p>
                          <div className="flex items-center gap-2">
                            {isActiveNow ? (
                              <Badge className="border-emerald-400/50 bg-emerald-500/20 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.3)]">
                                <span className="mr-1.5 inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                                Active
                              </Badge>
                            ) : null}
                            {isSaving ? <Badge variant="info">Saving</Badge> : null}
                          </div>
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          Updated {formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <Badge className={cn("text-[10px] font-semibold uppercase tracking-wide", ownerClassMap[task.owner])}>
                            {task.owner}
                          </Badge>
                          <Badge className={cn("text-[10px] font-semibold uppercase tracking-wide", priorityClassMap[priority])}>
                            {priority}
                          </Badge>
                          {task.tags.map((tag) => (
                            <Badge key={tag} variant="default" className="text-[10px]">
                              {tag}
                            </Badge>
                          ))}
                          {task.project ? (
                            <Badge variant="default" className="text-[10px] opacity-70">
                              {task.project}
                            </Badge>
                          ) : null}
                        </div>
                      </button>

                      <div className="mt-3 flex justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isDeleting}
                          onClick={() => void onDeleteTask(task.id)}
                          className="text-red-300 hover:bg-danger/10 hover:text-red-200"
                        >
                          {isDeleting ? "Deleting…" : "Delete"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
                {column.totalCount > column.tasks.length && (
                  <p className="rounded-lg border border-dashed border-border px-3 py-2 text-center text-xs text-muted-foreground">
                    Showing {column.tasks.length} of {column.totalCount}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {isCreateOpen ? (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setIsCreateOpen(false)}>
          <aside
            className="absolute inset-y-0 right-0 w-full max-w-2xl overflow-y-auto border-l border-border bg-background p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-xl font-semibold">Create Task</h3>
                <p className="text-sm text-muted-foreground">Capture the details so the board stays clear.</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setIsCreateOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="text-muted-foreground">Title *</span>
                  <Input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Task title" />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="text-muted-foreground">Project *</span>
                  <select
                    className={inputClassName}
                    value={newProject}
                    onChange={(event) => setNewProject(event.target.value)}
                  >
                    <option value="">{projectsLoading ? "Loading projects..." : "Select a project"}</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 text-sm">
                  <span className="text-muted-foreground">Owner *</span>
                  <select className={inputClassName} value={newOwner} onChange={(event) => setNewOwner(event.target.value as Task["owner"]) }>
                    <option value="">Select owner</option>
                    <option value="astra">Astra</option>
                    <option value="tyler">Tyler</option>
                  </select>
                </label>
                <label className="space-y-2 text-sm">
                  <span className="text-muted-foreground">Priority *</span>
                  <select
                    className={inputClassName}
                    value={newPriority}
                    onChange={(event) => setNewPriority(event.target.value as Task["priority"])}
                  >
                    <option value="">Select priority</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </label>
                <label className="space-y-2 text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <select
                    className={inputClassName}
                    value={newStatus}
                    onChange={(event) => setNewStatus(event.target.value as TaskStatus)}
                  >
                    <option value="not-started">Not started</option>
                    <option value="in-progress">In progress</option>
                    <option value="blocked">Blocked</option>
                    <option value="review">Review</option>
                    <option value="complete">Complete</option>
                  </select>
                </label>
                <label className="space-y-2 text-sm">
                  <span className="text-muted-foreground">Due date</span>
                  <input
                    type="date"
                    className={inputClassName}
                    value={newDueDate}
                    onChange={(event) => setNewDueDate(event.target.value)}
                  />
                </label>
              </div>

              <label className="space-y-2 text-sm">
                <span className="text-muted-foreground">Description *</span>
                <Textarea
                  value={newDescription}
                  onChange={(event) => setNewDescription(event.target.value)}
                  placeholder="What needs to happen?"
                  className="min-h-24"
                />
              </label>

              <label className="space-y-2 text-sm">
                <span className="text-muted-foreground">Completion criteria *</span>
                <Textarea
                  value={newCompletionCriteria}
                  onChange={(event) => setNewCompletionCriteria(event.target.value)}
                  placeholder="What does done look like?"
                  className="min-h-20"
                />
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="text-muted-foreground">Tags</span>
                  <Input value={newTags} onChange={(event) => setNewTags(event.target.value)} placeholder="comma separated" />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="text-muted-foreground">Reviewers</span>
                  <Input
                    value={newReviewers}
                    onChange={(event) => setNewReviewers(event.target.value)}
                    placeholder="tyler, astra"
                  />
                </label>
              </div>

              <label className="space-y-2 text-sm">
                <span className="text-muted-foreground">Output location</span>
                <Input
                  value={newOutputLocation}
                  onChange={(event) => setNewOutputLocation(event.target.value)}
                  placeholder="Where will the output live?"
                />
              </label>

              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => void onCreateTask()} disabled={creating}>
                  {creating ? "Creating…" : "Create task"}
                </Button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}

      {selectedTask ? (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedTaskId(null)}>
          <aside
            className="absolute inset-y-0 right-0 w-full max-w-2xl overflow-y-auto border-l border-border bg-background p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-xl font-semibold">{selectedTask.title}</h3>
                <p className="text-xs text-muted-foreground">
                  Created by {selectedTask.createdBy} • {formatDateTime(selectedTask.createdAt)}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedTaskId(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              <Badge variant="info">{statusLabel(selectedTask.status)}</Badge>
              <Badge className={cn("text-[10px] font-semibold uppercase tracking-wide", ownerClassMap[selectedTask.owner])}>
                Owner: {selectedTask.owner}
              </Badge>
              <Badge className={cn("text-[10px] font-semibold uppercase tracking-wide", priorityClassMap[selectedTask.priority])}>
                Priority: {selectedTask.priority}
              </Badge>
              <Badge variant="default">Project: {selectedTask.project}</Badge>
              {selectedTask.tags.map((tag) => (
                <Badge key={tag} variant="default">#{tag}</Badge>
              ))}
            </div>

            {selectedTask.outputLocation ? (
              <div className="mb-4 rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
                <p className="text-xs text-muted-foreground">Output Location</p>
                <p className="text-sm font-mono">{selectedTask.outputLocation}</p>
              </div>
            ) : null}

            {selectedTask.reviewers && selectedTask.reviewers.length > 0 ? (
              <div className="mb-4">
                <p className="text-xs text-muted-foreground">Reviewers: {selectedTask.reviewers.join(", ")}</p>
              </div>
            ) : null}

            {selectedTask.completionCriteria ? (
              <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2">
                <p className="text-xs font-medium text-emerald-400">Completion Criteria</p>
                <p className="mt-1 text-sm">{selectedTask.completionCriteria}</p>
              </div>
            ) : null}

            {selectedTask.completionEvidence ? (
              <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2">
                <p className="text-xs font-medium text-emerald-400">Completion Evidence</p>
                <p className="mt-1 text-sm">{selectedTask.completionEvidence}</p>
              </div>
            ) : null}

            {selectedTask.reviewInstructions ? (
              <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2">
                <p className="text-xs font-medium text-amber-400">Review Instructions</p>
                <p className="mt-1 text-sm whitespace-pre-line">{selectedTask.reviewInstructions}</p>
              </div>
            ) : null}

            <section className="space-y-2">
              <h4 className="text-sm font-medium">Description</h4>
              <Textarea
                value={descriptionDraft}
                onChange={(event) => setDescriptionDraft(event.target.value)}
                className="min-h-28"
              />
              <div className="flex justify-end">
                <Button onClick={() => void onSaveDescription()} disabled={savingDetails}>
                  {savingDetails ? "Saving…" : "Save Description"}
                </Button>
              </div>
            </section>

            <section className="mt-6 space-y-2">
              <h4 className="text-sm font-medium">Notes</h4>
              <Textarea
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
                placeholder="Add context, blockers, or decisions"
              />
              <div className="flex justify-end">
                <Button variant="secondary" onClick={() => void onAddNote()} disabled={savingDetails || !noteDraft.trim()}>
                  Add Note
                </Button>
              </div>

              {selectedTask.notes.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                  No notes yet. Add one to keep task context visible.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedTask.notes.map((note) => (
                    <div key={note.id} className="rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
                      <p className="text-sm">{note.body}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {note.by} • {formatDateTime(note.timestamp)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="mt-6 space-y-2">
              <h4 className="text-sm font-medium">Activity Timeline</h4>
              {selectedTask.activity.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                  No activity has been logged for this task.
                </p>
              ) : (
                <ol className="space-y-2">
                  {selectedTask.activity.map((entry) => (
                    <li key={`${entry.timestamp}-${entry.action}`} className="rounded-lg border border-border/70 px-3 py-2">
                      <p className="text-sm">{entry.action}</p>
                      <p className="text-xs text-muted-foreground">
                        {entry.by} • {formatDateTime(entry.timestamp)}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </aside>
        </div>
      ) : null}
    </>
  );
};
