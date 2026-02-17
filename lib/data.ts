import fs from "node:fs/promises";
import path from "node:path";
import { BRAIN_FOLDERS } from "@/lib/constants";
import type {
  AgentStatus,
  ApprovalItem,
  ApprovalPayload,
  ApprovalStatus,
  BrainDocument,
  BrainNode,
  CalendarEvent,
  CalendarPayload,
  SearchResult,
  Task,
  TaskNote,
  TaskPayload,
  TaskStatus
} from "@/lib/types";

const dataDir = path.join(process.cwd(), "data");
const tasksFilePath = path.join(dataDir, "tasks.json");
const approvalsFilePath = path.join(dataDir, "approvals.json");
const agentStatusFilePath = path.join(dataDir, "agent-status.json");
const calendarFilePath = path.join(dataDir, "calendar.json");
const defaultBrainDir = path.resolve(process.cwd(), "../memory");

const ensureDataDir = async (): Promise<void> => {
  await fs.mkdir(dataDir, { recursive: true });
};

const normalizeTask = (task: Omit<Task, "notes"> & { notes?: TaskNote[] }): Task => ({
  ...task,
  notes: Array.isArray(task.notes) ? task.notes : []
});

export const readTasks = async (): Promise<Task[]> => {
  const file = await fs.readFile(tasksFilePath, "utf-8");
  const parsed = JSON.parse(file) as TaskPayload;
  return parsed.tasks.map((task) => normalizeTask(task));
};

export const writeTasks = async (tasks: Task[]): Promise<void> => {
  await ensureDataDir();
  await fs.writeFile(tasksFilePath, JSON.stringify({ tasks }, null, 2), "utf-8");
};

export const readApprovals = async (): Promise<ApprovalItem[]> => {
  const file = await fs.readFile(approvalsFilePath, "utf-8");
  const parsed = JSON.parse(file) as ApprovalPayload;
  return parsed.items;
};

export const writeApprovals = async (items: ApprovalItem[]): Promise<void> => {
  await ensureDataDir();
  await fs.writeFile(approvalsFilePath, JSON.stringify({ items }, null, 2), "utf-8");
};

export const readAgentStatus = async (): Promise<AgentStatus | null> => {
  try {
    const file = await fs.readFile(agentStatusFilePath, "utf-8");
    return JSON.parse(file) as AgentStatus;
  } catch {
    return null;
  }
};

export const readCalendarEvents = async (): Promise<CalendarEvent[]> => {
  try {
    const file = await fs.readFile(calendarFilePath, "utf-8");
    const parsed = JSON.parse(file) as CalendarPayload;
    return Array.isArray(parsed.events) ? parsed.events : [];
  } catch {
    return [];
  }
};

const getBrainDir = (): string => process.env.BRAIN_DIR ?? defaultBrainDir;

const readDirectory = async (root: string, relativePath = ""): Promise<BrainNode[]> => {
  const target = path.join(root, relativePath);

  try {
    const entries = await fs.readdir(target, { withFileTypes: true });

    const nodes = await Promise.all(
      entries
        .filter((entry) => !entry.name.startsWith("."))
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(async (entry): Promise<BrainNode> => {
          const childPath = path.join(relativePath, entry.name);

          if (entry.isDirectory()) {
            return {
              name: entry.name,
              relativePath: childPath,
              type: "directory",
              children: await readDirectory(root, childPath)
            };
          }

          return {
            name: entry.name,
            relativePath: childPath,
            type: "file"
          };
        })
    );

    return nodes;
  } catch {
    return [];
  }
};

export const readBrainTree = async (): Promise<BrainNode[]> => {
  const brainDir = getBrainDir();

  const folderNodes = await Promise.all(
    BRAIN_FOLDERS.map(async (folder) => ({
      name: folder,
      relativePath: folder,
      type: "directory" as const,
      children: await readDirectory(brainDir, folder)
    }))
  );

  const rootNodes = await readDirectory(brainDir, "");

  const existingRoots = new Set(folderNodes.map((folder) => folder.name));
  const additionalRoots = rootNodes.filter((node) => !existingRoots.has(node.name));

  return [...folderNodes, ...additionalRoots];
};

export const readBrainDocument = async (relativePath: string): Promise<BrainDocument | null> => {
  const brainDir = getBrainDir();
  const absolutePath = path.join(brainDir, relativePath);

  try {
    const file = await fs.readFile(absolutePath, "utf-8");
    const stat = await fs.stat(absolutePath);

    return {
      relativePath,
      name: path.basename(relativePath),
      content: file,
      createdAt: stat.birthtime.toISOString(),
      modifiedAt: stat.mtime.toISOString()
    };
  } catch {
    return null;
  }
};

const flattenDocs = (nodes: BrainNode[]): BrainNode[] =>
  nodes.flatMap((node) => {
    if (node.type === "file") {
      return [node];
    }

    return [node, ...flattenDocs(node.children ?? [])];
  });

const sanitizeSnippet = (value: string): string => value.replace(/[#>*`\-|\n\r]/g, " ").replace(/\s+/g, " ").trim();

const buildDocSnippet = (content: string, query: string): string => {
  const clean = sanitizeSnippet(content);
  if (!clean) {
    return "";
  }

  if (!query) {
    return clean.slice(0, 140);
  }

  const index = clean.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) {
    return clean.slice(0, 140);
  }

  const start = Math.max(0, index - 55);
  const end = Math.min(clean.length, index + query.length + 85);
  return `${start > 0 ? "…" : ""}${clean.slice(start, end)}${end < clean.length ? "…" : ""}`;
};

const scoreMatch = (haystack: string, query: string, exactTitle = false): number => {
  if (!query) {
    return 1;
  }

  const normalizedHaystack = haystack.toLowerCase();
  const normalizedQuery = query.toLowerCase();

  if (exactTitle && normalizedHaystack.startsWith(normalizedQuery)) {
    return 120;
  }

  if (normalizedHaystack.includes(normalizedQuery)) {
    const words = normalizedQuery.split(/\s+/).filter(Boolean);
    const wordHits = words.filter((word) => normalizedHaystack.includes(word)).length;
    return 80 + wordHits * 5;
  }

  const queryWords = normalizedQuery.split(/\s+/).filter(Boolean);
  const partialHits = queryWords.filter((word) => normalizedHaystack.includes(word)).length;
  return partialHits * 10;
};

export const getSearchResults = async (query: string): Promise<SearchResult[]> => {
  const [tasks, tree] = await Promise.all([readTasks(), readBrainTree()]);
  const normalizedQuery = query.trim();

  const taskResults = tasks
    .map((task) => {
      const haystack = `${task.title} ${task.description} ${task.tags.join(" ")}`;
      const score = scoreMatch(haystack, normalizedQuery, task.title.toLowerCase().startsWith(normalizedQuery.toLowerCase()));

      if (normalizedQuery && score <= 0) {
        return null;
      }

      return {
        id: task.id,
        title: task.title,
        subtitle: `${task.status} • ${task.tags.join(", ") || "No tags"}`,
        href: `/kanban?task=${task.id}`,
        type: "task" as const,
        snippet: task.description,
        score
      };
    })
    .filter((result): result is NonNullable<typeof result> => Boolean(result));

  const markdownFiles = flattenDocs(tree).filter((node) => node.type === "file" && node.name.endsWith(".md"));

  const documentResults = await Promise.all(
    markdownFiles.map(async (file) => {
      const document = await readBrainDocument(file.relativePath);
      const content = document?.content ?? "";
      const haystack = `${file.name} ${file.relativePath} ${content}`;
      const score = scoreMatch(haystack, normalizedQuery, file.name.toLowerCase().startsWith(normalizedQuery.toLowerCase()));

      if (normalizedQuery && score <= 0) {
        return null;
      }

      return {
        id: file.relativePath,
        title: file.name.replace(/\.md$/i, ""),
        subtitle: file.relativePath,
        href: `/brain?doc=${encodeURIComponent(file.relativePath)}`,
        type: "document" as const,
        snippet: buildDocSnippet(content, normalizedQuery),
        score
      };
    })
  );

  return [...taskResults, ...documentResults.filter((result): result is NonNullable<typeof result> => Boolean(result))]
    .sort((a, b) => b.score - a.score)
    .slice(0, 15)
    .map((result) => ({
      id: result.id,
      title: result.title,
      subtitle: result.subtitle,
      href: result.href,
      type: result.type,
      snippet: result.snippet
    }));
};

export const createTask = async (payload: {
  title: string;
  description: string;
  tags: string[];
  createdBy?: "astra" | "tyler";
}): Promise<Task> => {
  const now = new Date().toISOString();
  const actor = payload.createdBy ?? "tyler";

  const newTask: Task = {
    id: crypto.randomUUID(),
    title: payload.title,
    description: payload.description,
    status: "backlog",
    tags: payload.tags,
    notes: [],
    createdAt: now,
    updatedAt: now,
    createdBy: actor,
    activity: [
      {
        timestamp: now,
        action: "Task created",
        by: actor
      }
    ]
  };

  const tasks = await readTasks();
  tasks.unshift(newTask);
  await writeTasks(tasks);

  return newTask;
};

export const updateTaskStatus = async (taskId: string, status: TaskStatus): Promise<Task | null> => {
  const tasks = await readTasks();
  const task = tasks.find((item) => item.id === taskId);

  if (!task) {
    return null;
  }

  const now = new Date().toISOString();
  task.status = status;
  task.updatedAt = now;
  task.activity.unshift({
    timestamp: now,
    action: `Status changed to ${status}`,
    by: "tyler"
  });

  await writeTasks(tasks);
  return task;
};

export const updateTaskDetails = async (payload: {
  taskId: string;
  description?: string;
  note?: string;
  by?: "astra" | "tyler";
}): Promise<Task | null> => {
  const tasks = await readTasks();
  const task = tasks.find((item) => item.id === payload.taskId);

  if (!task) {
    return null;
  }

  const actor = payload.by ?? "tyler";
  const now = new Date().toISOString();
  let changed = false;

  if (typeof payload.description === "string" && payload.description.trim() !== task.description) {
    task.description = payload.description.trim();
    task.activity.unshift({
      timestamp: now,
      action: "Description updated",
      by: actor
    });
    changed = true;
  }

  if (typeof payload.note === "string" && payload.note.trim().length > 0) {
    const noteBody = payload.note.trim();
    task.notes.unshift({
      id: crypto.randomUUID(),
      body: noteBody,
      by: actor,
      timestamp: now
    });
    task.activity.unshift({
      timestamp: now,
      action: `Note added: ${noteBody.slice(0, 72)}${noteBody.length > 72 ? "…" : ""}`,
      by: actor
    });
    changed = true;
  }

  if (!changed) {
    return task;
  }

  task.updatedAt = now;
  await writeTasks(tasks);
  return task;
};

export const deleteTask = async (taskId: string): Promise<boolean> => {
  const tasks = await readTasks();
  const nextTasks = tasks.filter((task) => task.id !== taskId);

  if (nextTasks.length === tasks.length) {
    return false;
  }

  await writeTasks(nextTasks);
  return true;
};

export const updateApprovalStatus = async (
  approvalId: string,
  status: Exclude<ApprovalStatus, "pending">
): Promise<ApprovalItem | null> => {
  const items = await readApprovals();
  const item = items.find((entry) => entry.id === approvalId);

  if (!item) {
    return null;
  }

  item.status = status;
  item.resolvedAt = new Date().toISOString();

  await writeApprovals(items);
  return item;
};
