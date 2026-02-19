/* eslint-disable */
/**
 * STUB FILE - will be replaced by `npx convex dev`
 */

type QueryCtx = {
  db: {
    query: (table: string) => any;
    insert: (table: string, doc: any) => Promise<string>;
    patch: (id: string, updates: any) => Promise<void>;
    delete: (id: string) => Promise<void>;
  };
};

type MutationCtx = QueryCtx;

type ActionCtx = {
  runQuery: (ref: any, args?: any) => Promise<any>;
  runMutation: (ref: any, args?: any) => Promise<any>;
};

export function query(config: any): any {
  return config;
}

export function mutation(config: any): any {
  return config;
}

export function internalQuery(config: any): any {
  return config;
}

export function internalMutation(config: any): any {
  return config;
}

export function action(config: any): any {
  return config;
}

export function internalAction(config: any): any {
  return config;
}

export function httpAction(handler: any): any {
  return handler;
}
