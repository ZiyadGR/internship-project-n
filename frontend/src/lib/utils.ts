import type { Log } from "./types";

export const now = () =>
  new Date().toISOString().slice(0, 19).replace("T", " ");

export const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

/** Saves `data` as a file in the browser. */
export function download(name: string, mime: string, data: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: mime }));
  a.download = name;
  a.click();
}

export function toCSV(rows: Log[]) {
  const esc = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
  const header = "id,horodatage,auteur,action,cible,ip";
  const body = rows.map((r) =>
    [r.id, r.ts, r.actor, r.action, r.target, r.ip].map(esc).join(","),
  );
  return [header, ...body].join("\n");
}
