export type TaskStatus = "not-started" | "in-progress" | "blocked" | "review" | "complete" | "killed";

export type TaskOutcome = "value" | "busywork" | "pending" | "mixed";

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
  project: string;
  owner: "astra" | "tyler";
  priority: "critical" | "high" | "medium" | "low";
  status: TaskStatus;
  tags: string[];
  notes: TaskNote[];
  outputLocation?: string;
  reviewers?: string[];
  completionCriteria?: string;
  completionEvidence?: string;
  reviewInstructions?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: "astra" | "tyler";
  activity: TaskActivity[];
  outcome?: TaskOutcome;
  valueGenerated?: string;
};

export type TaskPayload = {
  tasks: Task[];
};

export type Project = {
  id: string;
  name: string;
  description: string;
  owner: "astra" | "tyler";
  status: "active" | "paused" | "complete";
  completionCriteria: string;
  definitionOfDone: string;
  strategicRelevance: string;
  revenueOrLeverage?: string;
  risks?: string[];
  createdAt: string;
  updatedAt: string;
};

export type ProjectPayload = {
  projects: Project[];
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

export type DirectionObjective = {
  name: string;
  status: string;
  detail: string;
};

export type DirectionInitiative = {
  name: string;
  status: string;
  platform?: string;
  priceRange?: string;
};

export type DirectionState = {
  currentPriorities: string[];
  activeObjectives: DirectionObjective[];
  revenueInitiatives: DirectionInitiative[];
  pendingDecisions: string[];
  recentWins: string[];
  knownRisks: string[];
};

export type CRMContact = {
  id: string;
  name: string;
  email?: string;
  source: string;
  status: "lead" | "qualified" | "client" | "inactive";
  value?: number;
  notes?: string;
  createdAt: string;
};

export type CRMPipeline = {
  stages: string[];
  value: Record<string, number>;
};

export type CRMStats = {
  totalContacts: number;
  activeLeads: number;
  activeClients: number;
  totalRevenue: number;
  lifetimeValue: number;
};

export type CRMData = {
  contacts: CRMContact[];
  leads: CRMContact[];
  clients: CRMContact[];
  pipeline: CRMPipeline;
  stats: CRMStats;
  notes?: Array<{ date: string; note: string }>;
};

export type MemoryFileEntry = {
  id: string;
  name: string;
  relativePath: string;
  absolutePath: string;
  content: string;
  modifiedAt: string;
};

export type MemoryPayload = {
  files: MemoryFileEntry[];
};

export type ContentStage = "idea" | "draft" | "review" | "approved" | "posted";

export type ContentPlatform = "X" | "Reddit" | "Blog";

export type ContentItem = {
  id: string;
  title: string;
  body: string;
  platform: ContentPlatform;
  stage: ContentStage;
  createdAt: string;
  updatedAt: string;
};

export type ContentPayload = {
  items: ContentItem[];
};

export type ActivityEventType = "cron" | "build" | "task" | "deploy" | "system";

export type ActivityEvent = {
  id: string;
  timestamp: string;
  action: string;
  by: string;
  type: ActivityEventType;
  taskId?: string;
  taskTitle?: string;
};

export type ActivityPayload = {
  events: ActivityEvent[];
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  emoji: string;
  status: "online" | "idle" | "offline";
  model?: string;
  capabilities: string[];
};

export type TeamPayload = {
  members: TeamMember[];
};

export type InquiryStatus = "new" | "contacted" | "quoted" | "accepted" | "rejected";

export type InquirySource = "reddit" | "x" | "email" | "referral" | "direct";

export type Inquiry = {
  id: string;
  clientName: string;
  contact: string;
  source: InquirySource;
  projectType: string;
  budget?: string;
  description: string;
  status: InquiryStatus;
  quotedPrice?: number;
  followUpDate?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type InquiryStats = {
  total: number;
  new: number;
  contacted: number;
  quoted: number;
  accepted: number;
  rejected: number;
  converted: number;
};

export type InquiryPayload = {
  inquiries: Inquiry[];
  stats: InquiryStats;
  lastUpdated: string;
};
