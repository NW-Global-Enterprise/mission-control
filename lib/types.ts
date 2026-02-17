export type TaskStatus = "backlog" | "in-progress" | "review" | "done";

export type TaskActivity = {
  timestamp: string;
  action: string;
  by: string;
};

export type TaskNote = {
  id: string;
  body: string;
  by: "astra" | "tyler";
  timestamp: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  tags: string[];
  notes: TaskNote[];
  createdAt: string;
  updatedAt: string;
  createdBy: "astra" | "tyler";
  activity: TaskActivity[];
};

export type TaskPayload = {
  tasks: Task[];
};

export type ApprovalType = "tweet" | "post" | "pr" | "content";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export type ApprovalItem = {
  id: string;
  title: string;
  type: ApprovalType;
  content: string;
  status: ApprovalStatus;
  createdAt: string;
  resolvedAt: string | null;
};

export type ApprovalPayload = {
  items: ApprovalItem[];
};

export type BrainNode = {
  name: string;
  relativePath: string;
  type: "file" | "directory";
  children?: BrainNode[];
};

export type BrainDocument = {
  relativePath: string;
  name: string;
  content: string;
  createdAt: string;
  modifiedAt: string;
};

export type SearchResult = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  type: "task" | "document";
  snippet?: string;
};

export type AgentStatus = {
  name: string;
  status: "idle" | "working";
  currentTask: string;
  lastHeartbeat: string;
  lastUpdate?: string;
  model?: string;
  todayStats?: {
    tasksCompleted: number;
    skillsBuilt: number;
    subAgentsSpawned: number;
    codexBuilds: number;
  };
};

export type AgentStatusPayload = AgentStatus;

export type CalendarEventType = "cron" | "task" | "event";

export type CalendarEvent = {
  date: string;
  time?: string;
  title: string;
  type: CalendarEventType;
  recurring?: boolean;
  source?: string;
};

export type CalendarPayload = {
  events: CalendarEvent[];
};
