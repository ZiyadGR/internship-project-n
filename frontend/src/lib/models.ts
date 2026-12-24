import { z } from "zod";
import type { Locale, Translate } from "./i18n";

export type Role = "Default" | "super_admin";
export type User = {
  id: string;
  fullname: string;
  email: string;
  department: string;
  nickname: string;
  created_at: string;
  role: Role;
};
export type Solution = {
  id: string;
  title: string;
  url: string;
  description: string | null;
  created_at: string;
  icon_version: string | null;
};

export type SolutionStats = {
  solution_id: string;
  opens: number;
  unique_users: number;
  assigned: number;
  last_opened: string | null;
};

export type Assignment = {
  id: string;
  user_id: string;
  solution_id: string;
  granted_at: string;
};

export type AuditEvent = {
  id: string;
  timestamp: string;
  actor_user_id: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  result: "success" | "failure";
  details: string | null;
};
export type AuditEventPage = {
  items: AuditEvent[];
  total: number;
  limit: number;
  offset: number;
};

export function validDestination(url: string) {
  if (!/^https?:\/\//i.test(url)) return false;
  try {
    return Boolean(new URL(url).hostname);
  } catch {
    return false;
  }
}
const required = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "requiredField")
    .max(max, "maxLength:" + max);
const fullName = required(50);
const department = required(100);
export const profileSchema = z.object({
  fullname: fullName,
  department,
  nickname: required(30)
    .transform((value) => value.toLowerCase())
    .pipe(z.string().regex(/^[a-z0-9]+(?:\.[a-z0-9]+)*$/, "nicknameFormat")),
});
export type ProfileInput = z.infer<typeof profileSchema>;
export const loginSchema = z.object({
  email: z.string().trim().max(120, "maxLength:120").email("invalidEmail"),
  password: z.string().min(1, "enterPassword"),
});
export const registerSchema = loginSchema
  .extend({
    fullname: fullName,
    department,
    password: z.string().min(8, "shortPassword").max(128, "maxLength:128"),
    confirmation: z.string().min(1, "confirmRequired"),
  })
  .refine((v) => v.password === v.confirmation, {
    path: ["confirmation"],
    message: "passwordMismatch",
  });
export const solutionSchema = z.object({
  title: required(50),
  url: required(2048).refine(validDestination, "invalidUrl"),
  description: required(2048),
});
export type Login = z.infer<typeof loginSchema>;
export type Registration = Omit<z.infer<typeof registerSchema>, "confirmation">;
export type SolutionInput = z.infer<typeof solutionSchema>;

export const roleName = (role: Role, t: Translate) =>
  t(role === "super_admin" ? "superAdmin" : "employee");
export const formatDate = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
export const matches = (
  search: string,
  ...fields: (string | null | undefined)[]
) => fields.some((f) => f?.toLowerCase().includes(search.trim().toLowerCase()));
export type Sort = "used" | "az" | "za" | "newest" | "oldest";
export function sorted<T extends { created_at: string }>(
  items: T[],
  sort: Sort,
  name: (item: T) => string,
  locale: Locale = "en",
) {
  return [...items].sort((a, b) =>
    sort === "az" || sort === "za"
      ? name(a).localeCompare(name(b), locale, {
          sensitivity: "base",
          numeric: true,
        }) * (sort === "az" ? 1 : -1)
      : (Date.parse(a.created_at) - Date.parse(b.created_at)) *
        (sort === "oldest" ? 1 : -1),
  );
}
