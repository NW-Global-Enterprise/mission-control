/* eslint-disable */
/**
 * STUB FILE - will be replaced by `npx convex dev`
 * Provides typed function references for build-time type checking.
 */
import type { FunctionReference, DefaultFunctionArgs } from "convex/server";

type QueryRef<Args extends DefaultFunctionArgs = Record<string, never>, ReturnType = unknown> = FunctionReference<"query", "public", Args, ReturnType>;
type MutationRef<Args extends DefaultFunctionArgs = Record<string, never>, ReturnType = unknown> = FunctionReference<"mutation", "public", Args, ReturnType>;

// Document types matching schema
export type TaskDoc = {
  _id: string;
  taskId: string;
  title: string;
  description: string;
  project: string;
  owner: string;
  status: string;
  priority: string;
  tags: string[];
  notes: Array<{ id: string; body: string; by: string; timestamp: string }>;
  outputLocation?: string;
  reviewers: string[];
  completionCriteria?: string;
  completionEvidence?: string;
  reviewInstructions?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  activity: Array<{ timestamp: string; action: string; by: string }>;
};

export type ProjectDoc = {
  _id: string;
  projectId: string;
  name: string;
  description: string;
  owner: string;
  status: string;
  completionCriteria: string;
  definitionOfDone: string;
  strategicRelevance: string;
  revenueOrLeverage?: string;
  risks: string[];
  createdAt: string;
  updatedAt: string;
};

export type ActivityEventDoc = {
  _id: string;
  eventId: string;
  timestamp: string;
  action: string;
  byAgent: string;
  type: string;
  taskId?: string;
  taskTitle?: string;
};

export type ContentItemDoc = {
  _id: string;
  contentId: string;
  title: string;
  body: string;
  platform: string;
  stage: string;
  createdAt: string;
  updatedAt: string;
};

export type CalendarEventDoc = {
  _id: string;
  eventId: string;
  date: string;
  time?: string;
  title: string;
  type: string;
  recurring: boolean;
  source?: string;
};

// Stub function that returns the right shape
const stubRef = () => ({ _type: "function" as const });

// Tasks
export const tasks = {
  list: stubRef() as any as QueryRef<{}, TaskDoc[]>,
  getById: stubRef() as any as QueryRef<{ taskId: string }, TaskDoc | null>,
  getByStatus: stubRef() as any as QueryRef<{ status: string }, TaskDoc[]>,
  getByProject: stubRef() as any as QueryRef<{ project: string }, TaskDoc[]>,
  create: stubRef() as any as MutationRef<{ taskId: string; title: string; description?: string; project?: string; owner?: string; status?: string; priority?: string; tags?: string[]; notes?: TaskDoc["notes"]; outputLocation?: string; reviewers?: string[]; completionCriteria?: string; completionEvidence?: string; reviewInstructions?: string; dueDate?: string; createdBy?: string }, string>,
  update: stubRef() as any as MutationRef<{ taskId: string; title?: string; description?: string; project?: string; owner?: string; status?: string; priority?: string; tags?: string[]; notes?: TaskDoc["notes"]; outputLocation?: string; reviewers?: string[]; completionCriteria?: string; completionEvidence?: string; reviewInstructions?: string; dueDate?: string; activity?: TaskDoc["activity"] }, void>,
  remove: stubRef() as any as MutationRef<{ taskId: string }, void>,
};

// Projects
export const projects = {
  list: stubRef() as any as QueryRef<{}, ProjectDoc[]>,
  getById: stubRef() as any as QueryRef<{ projectId: string }, ProjectDoc | null>,
  create: stubRef() as any as MutationRef<{ projectId: string; name: string; description?: string; owner?: string; status?: string; completionCriteria?: string; definitionOfDone?: string; strategicRelevance?: string; revenueOrLeverage?: string; risks?: string[] }, string>,
  update: stubRef() as any as MutationRef<{ projectId: string; name?: string; description?: string; owner?: string; status?: string; completionCriteria?: string; definitionOfDone?: string; strategicRelevance?: string; revenueOrLeverage?: string; risks?: string[] }, void>,
};

// Activity
export const activity = {
  list: stubRef() as any as QueryRef<{ limit?: number }, ActivityEventDoc[]>,
  add: stubRef() as any as MutationRef<{ eventId: string; timestamp: string; action: string; byAgent: string; type?: string; taskId?: string; taskTitle?: string }, string>,
};

// Content
export const content = {
  list: stubRef() as any as QueryRef<{}, ContentItemDoc[]>,
  create: stubRef() as any as MutationRef<{ contentId: string; title: string; body?: string; platform?: string; stage?: string }, string>,
  updateStage: stubRef() as any as MutationRef<{ contentId: string; stage: string }, void>,
};

// Calendar
export const calendar = {
  list: stubRef() as any as QueryRef<{}, CalendarEventDoc[]>,
  create: stubRef() as any as MutationRef<{ eventId: string; date: string; time?: string; title: string; type?: string; recurring?: boolean; source?: string }, string>,
  remove: stubRef() as any as MutationRef<{ eventId: string }, void>,
};

export const api = {
  tasks,
  projects,
  activity,
  content,
  calendar,
};

export type Api = typeof api;
