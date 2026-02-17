"use client";

import { formatDistanceToNow } from "date-fns";
import { X } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TASK_COLUMNS } from "@/lib/constants";
import type { Task, TaskStatus } from "@/lib/types";
import { formatDateTime, statusLabel } from "@/lib/utils";

type CreateTaskInput = {
  title: string;
  description: string;
  tags: string[];
};

const parseTags = (value: string): string[] =>
  value
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

export const KanbanBoard = ({ initialTasks, focusTaskId }: { initialTasks: Task[]; focusTaskId?: string }) => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(focusTaskId ?? null);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingTaskId, setSavingTaskId] = useState<string | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [savingDetails, setSavingDetails] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newTags, setNewTags] = useState("");
  const [descriptionDraft, setDescriptionDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");

  const groupedTasks = useMemo(
    () =>
      TASK_COLUMNS.map((column) => ({
        ...column,
        tasks: tasks
          .filter((task) => task.status === column.id)
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      })),
    [tasks]
  );

  const selectedTask = tasks.find((task) => task.id === selectedTaskId) ?? null;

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
    const payload: CreateTaskInput = {
      title: newTitle.trim(),
      description: newDescription.trim(),
      tags: parseTags(newTags)
    };

    if (!payload.title || !payload.description) {
      setError("Title and description are required.");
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
      setNewTags("");
      setSelectedTaskId(result.task.id);
      setDescriptionDraft(result.task.description);
    } catch {
      setError("Could not create task. Try again.");
    } finally {
      setCreating(false);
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

  return (
    <>
      <div className="space-y-5 page-transition">
        <Card>
          <CardHeader>
            <CardTitle>Create Task</CardTitle>
            <CardDescription>Capture new work and drop it directly into backlog.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            <Input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Title" />
            <Input value={newTags} onChange={(event) => setNewTags(event.target.value)} placeholder="Tags (comma separated)" />
            <Button onClick={() => void onCreateTask()} disabled={creating}>
              {creating ? "Creating…" : "Add Task"}
            </Button>
            <Textarea
              className="md:col-span-3"
              value={newDescription}
              onChange={(event) => setNewDescription(event.target.value)}
              placeholder="Description"
            />
          </CardContent>
        </Card>

        {error ? (
          <p className="rounded-lg border border-danger/50 bg-danger/10 px-3 py-2 text-sm text-red-300">{error}</p>
        ) : null}

        <div className="grid gap-4 xl:grid-cols-4">
          {groupedTasks.map((column) => (
            <Card
              key={column.id}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => void onDropToColumn(column.id)}
              className="min-h-[420px] transition-all duration-200 hover:border-primary/40"
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{column.title}</CardTitle>
                  <Badge variant={column.id === "done" ? "success" : "default"}>{column.tasks.length}</Badge>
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

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => setDragTaskId(task.id)}
                      className="rounded-xl border border-border bg-background/60 p-3 transition-all duration-200 hover:border-primary/40"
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
                          {isSaving ? <Badge variant="info">Saving</Badge> : null}
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          Updated {formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {task.tags.map((tag) => (
                            <Badge key={tag} variant="default" className="text-[10px]">
                              {tag}
                            </Badge>
                          ))}
                          <Badge variant="info" className="text-[10px]">
                            by {task.createdBy}
                          </Badge>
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
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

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
              {selectedTask.tags.map((tag) => (
                <Badge key={tag} variant="default">#{tag}</Badge>
              ))}
            </div>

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
