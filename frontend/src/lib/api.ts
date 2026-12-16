import type { Log, Solution, User } from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { credentials: "include" });
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return res.json();
}

// Paths are placeholders: change them to match your API.
export const api = {
  users: () => get<User[]>("/users"),
  solutions: () => get<Solution[]>("/solutions"),
  adminLogs: () => get<Log[]>("/logs/admin"),
  userLogs: () => get<Log[]>("/logs/users"),
};
