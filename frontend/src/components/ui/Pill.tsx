import type { ReactNode } from "react";
import type { Role } from "@/lib/types";

export const roleStyle: Record<Role, string> = {
  Administrateur: "bg-brand-900/10 text-brand-900",
  Éditeur: "bg-lime-100 text-lime-800",
  Lecteur: "bg-brand-500/10 text-brand-700",
};

export const pillSoft = "bg-brand-500/10 text-brand-700";
export const pillGood = "bg-emerald-100 text-emerald-800";
export const pillBad = "bg-red-100 text-red-800";
export const pillOff = "bg-neutral-200 text-neutral-600";

export default function Pill({
  children,
  cls = pillSoft,
}: {
  children: ReactNode;
  cls?: string;
}) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}
    >
      {children}
    </span>
  );
}
