import type {
  Assignment,
  AuditEventPage,
  Login,
  ProfileInput,
  Registration,
  Role,
  Solution,
  SolutionInput,
  SolutionStats,
  User,
} from "./models";
import type { MessageKey } from "./i18n";
import en from "./messages/en";
import { track } from "./replay";

const base = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");
const users = "/api/users",
  solutions = "/api/solutions",
  access = solutions + "/access";
const errors: Record<number, MessageKey> = {
  0: "networkError",
  400: "badRequest",
  401: "unauthorized",
  403: "forbidden",
  404: "missingRecord",
  409: "conflict",
  422: "invalidFields",
  429: "rateLimit",
};
export function iconUrl(id: string, version: string) {
  return `${base}${solutions}/${id}/icon?v=${encodeURIComponent(version)}`;
}
export class ApiError extends Error {
  constructor(
    public status: number,
    message?: string,
    public fields: Record<string, string> = {},
  ) {
    super(message || en[errors[status] ?? "serverError"]);
  }
}
// FastAPI currently sends English details. Map known responses and use a translated fallback by status.
const detailKeys = [
  "invalidCredentials",
  "restoreFailed",
  "nicknameTaken",
  "emailTaken",
  "signupConflict",
  "solutionExists",
  "solutionUrlTaken",
  "accessGiven",
  "adminOnly",
  "originDenied",
  "userMissing",
  "solutionMissing",
  "solutionGone",
  "accessMissing",
  "grantConflict",
  "selfRole",
  "selfDelete",
] as const satisfies readonly MessageKey[];

export function errorKey(error: unknown): MessageKey {
  if (!(error instanceof ApiError)) return "genericError";
  return (
    detailKeys.find((key) => en[key] === error.message) ??
    errors[error.status] ??
    "serverError"
  );
}
type Options = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: object;
  signal?: AbortSignal;
};
async function request<T>(
  operation: string,
  path: string,
  { method = "GET", body, signal }: Options = {},
): Promise<T> {
  let requestId: string | null = null;
  try {
    const form = body instanceof URLSearchParams || body instanceof FormData;
    const response = await fetch(base + path, {
      method,
      signal,
      credentials: "include",
      cache: "no-store",
      headers:
        body && !form ? { "Content-Type": "application/json" } : undefined,
      body: form ? body : body ? JSON.stringify(body) : undefined,
    });
    if (response.status === 204) return undefined as T;
    if (response.ok) return (await response.json()) as T;
    requestId = response.headers.get("X-Request-ID");
    const { status } = response;
    const detail = (await response.json().catch(() => null))?.detail;
    const fields: Record<string, string> = {};
    if (Array.isArray(detail)) {
      for (const item of detail) {
        const field = item.loc?.at(-1);
        if (typeof field === "string" && typeof item.msg === "string")
          fields[field === "username" ? "email" : field] = item.msg;
      }
    }
    const message =
      operation === "login" && status === 401
        ? "Incorrect email or password."
        : typeof detail === "string" &&
            status < 500 &&
            status !== 401 &&
            status !== 429
          ? detail
          : Object.values(fields)[0];
    throw new ApiError(status, message, fields);
  } catch (e) {
    if (signal?.aborted) throw e;
    const error = e instanceof ApiError ? e : new ApiError(0);
    track("request_failed", {
      operation,
      status: error.status,
      ...(requestId ? { request_id: requestId } : {}),
    });
    if (
      error.status === 401 &&
      !["login", "signup", "session"].includes(operation)
    )
      window.dispatchEvent(new Event("session-expired"));
    if (error.status === 403 && operation !== "session")
      window.dispatchEvent(new Event("refresh-role"));
    throw error;
  }
}

export const api = {
  signup: (data: Registration) =>
    request<User>("signup", users + "/signup", { method: "POST", body: data }),
  login: ({ email, password }: Login) =>
    request<User>("login", users + "/token", {
      method: "POST",
      body: new URLSearchParams({ username: email, password }),
    }),
  logout: () =>
    request<{ message: string }>("logout", users + "/logout", {
      method: "POST",
    }),
  me: (signal?: AbortSignal) =>
    request<User>("session", users + "/me", { signal }),
  profile: (body: Partial<ProfileInput>) =>
    request<User>("profile", users + "/me", { method: "PATCH", body }),
  users: (signal: AbortSignal) =>
    request<User[]>("users", users + "/", { signal }),
  user: (id: string, signal: AbortSignal) =>
    request<User>("user", users + "/" + id, { signal }),
  assigned: (id: string, signal: AbortSignal) =>
    request<Solution[]>("assigned", users + "/" + id + "/solutions", {
      signal,
    }),
  role: (id: string, role: Role) =>
    request<User>("role", users + "/" + id + "/role", {
      method: "PATCH",
      body: { role },
    }),
  deleteUser: (id: string) =>
    request<void>("delete_user", users + "/" + id, { method: "DELETE" }),
  mine: (signal: AbortSignal) =>
    request<Solution[]>("mine", solutions + "/mine", { signal }),
  solutions: (signal: AbortSignal) =>
    request<Solution[]>("solutions", solutions + "/", { signal }),
    stats: (signal: AbortSignal) =>
    request<SolutionStats[]>("stats", solutions + "/stats", { signal }),
  uploadIcon: (id: string, file: File) => {
    const body = new FormData();
    body.append("file", file);
    return request<void>("upload_icon", solutions + "/" + id + "/icon", {
      method: "POST",
      body,
    });
  },
  create: (data: SolutionInput) =>
    request<Solution>("create_solution", solutions + "/", {
      method: "POST",
      body: data,
    }),
  update: (id: string, data: Partial<SolutionInput>) =>
    request<Solution>("edit_solution", solutions + "/" + id, {
      method: "PATCH",
      body: data,
    }),
  deleteSolution: (id: string) =>
    request<void>("delete_solution", solutions + "/" + id, {
      method: "DELETE",
    }),
  launch: (id: string) =>
    request<void>("launch", solutions + "/" + id + "/launch", {
      method: "POST",
    }),
  activity: (
    offset: number,
    limit: number,
    signal: AbortSignal,
    userId?: string,
  ) =>
  request<AuditEventPage>(
    "activity",
    `/api/admin/audit-events?limit=${limit}&offset=${offset}${userId ? `&user_id=${userId}` : ""}`,
    { signal },
  ),
  activityRange: (offset: number, end_at: string, start_at?: string) =>
  request<AuditEventPage>(
    "activity",
    "/api/admin/audit-events?" +
      new URLSearchParams({
        limit: "100",
        offset: String(offset),
        end_at,
        ...(start_at ? { start_at } : {}),
      }),
  ),
  assignments: (signal: AbortSignal) =>
    request<Assignment[]>("assignments", access, { signal }),
  grant: (user_id: string, solution_id: string) =>
    request<Assignment>("grant", access, {
      method: "POST",
      body: { user_id, solution_id },
    }),
  revoke: (user: string, solution: string) =>
    request<void>("revoke", access + "/" + user + "/" + solution, {
      method: "DELETE",
    }),
};
