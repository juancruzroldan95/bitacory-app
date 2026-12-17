/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as crons from "../crons.js";
import type * as functions_agent from "../functions/agent.js";
import type * as functions_crons from "../functions/crons.js";
import type * as functions_goals from "../functions/goals.js";
import type * as functions_habits from "../functions/habits.js";
import type * as functions_mcp from "../functions/mcp.js";
import type * as functions_messages from "../functions/messages.js";
import type * as functions_noteVersions from "../functions/noteVersions.js";
import type * as functions_journal from "../functions/journal.js";
import type * as functions_notes from "../functions/notes.js";
import type * as functions_profiles from "../functions/profiles.js";
import type * as functions_sessions from "../functions/sessions.js";
import type * as habitDates from "../habitDates.js";
import type * as http from "../http.js";
import type * as journalContent from "../journalContent.js";
import type * as mcpHttp from "../mcpHttp.js";
import type * as mcpKey from "../mcpKey.js";
import type * as router from "../router.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  crons: typeof crons;
  "functions/agent": typeof functions_agent;
  "functions/crons": typeof functions_crons;
  "functions/goals": typeof functions_goals;
  "functions/habits": typeof functions_habits;
  "functions/mcp": typeof functions_mcp;
  "functions/messages": typeof functions_messages;
  "functions/noteVersions": typeof functions_noteVersions;
  "functions/journal": typeof functions_journal;
  "functions/notes": typeof functions_notes;
  "functions/profiles": typeof functions_profiles;
  "functions/sessions": typeof functions_sessions;
  habitDates: typeof habitDates;
  http: typeof http;
  journalContent: typeof journalContent;
  mcpHttp: typeof mcpHttp;
  mcpKey: typeof mcpKey;
  router: typeof router;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  agent: import("@convex-dev/agent/_generated/component.js").ComponentApi<"agent">;
  rag: import("@convex-dev/rag/_generated/component.js").ComponentApi<"rag">;
};
