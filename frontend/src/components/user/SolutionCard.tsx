import type { Solution } from "@/lib/types";
import Pill from "../ui/Pill";
import { card, cardLink } from "../ui/styles";

export default function SolutionCard({ solution: s }: { solution: Solution }) {
  return (
    <a
      href={s.url}
      target="_blank"
      rel="noreferrer"
      className={`${card} ${cardLink} group block p-6`}
    >
      <div className="flex items-center justify-between">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-900 font-serif text-xl font-semibold text-white shadow-lg shadow-brand-900/20 transition-transform group-hover:-rotate-6">
          {s.name[0]}
        </span>
        <Pill>{s.category}</Pill>
      </div>
      <h3 className="mt-4 text-2xl">{s.name}</h3>
      <div className="mt-1 truncate text-xs text-muted">{s.url}</div>
      <div className="mt-6 flex items-center gap-2 text-sm font-medium text-brand-600">
        Ouvrir{" "}
        <span className="transition-transform group-hover:translate-x-1">
          →
        </span>
      </div>
    </a>
  );
}
