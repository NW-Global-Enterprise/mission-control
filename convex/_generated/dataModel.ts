/* eslint-disable */
/**
 * STUB FILE - will be replaced by `npx convex dev`
 */

export type { TaskDoc, ProjectDoc, ActivityEventDoc, ContentItemDoc, CalendarEventDoc } from "./api";

export type Id<_TableName extends string> = string;

export type Doc =
  | import("./api").TaskDoc
  | import("./api").ProjectDoc
  | import("./api").ActivityEventDoc
  | import("./api").ContentItemDoc
  | import("./api").CalendarEventDoc;
