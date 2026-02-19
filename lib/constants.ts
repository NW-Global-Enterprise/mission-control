export const TASK_COLUMNS = [
  { id: "not-started", title: "Not Started" },
  { id: "in-progress", title: "In Progress" },
  { id: "blocked", title: "Blocked" },
  { id: "review", title: "Review" },
  { id: "complete", title: "Complete" }
] as const;

export const APPROVAL_TYPES = ["tweet", "post", "pr", "content"] as const;

export const BRAIN_FOLDERS = ["journals", "research", "ideas", "concepts", "drafts"];

export const APP_SETTINGS = {
  agentName: "Astra",
  model: "anthropic/claude-opus-4-6",
  todoistProjectId: "mission-control-primary",
  discordChannels: ["#astra-ops", "#approvals", "#todoist-sync"],
  memoryDirectory: "../memory",
  brainFolders: BRAIN_FOLDERS,
  cronJobs: [
    { name: "Morning Brief", schedule: "08:00 daily" },
    { name: "Afternoon Research", schedule: "14:00 daily" },
    { name: "Nightly Autonomous Work", schedule: "23:00 daily" }
  ]
} as const;
