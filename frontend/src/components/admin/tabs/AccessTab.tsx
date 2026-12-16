import { useState } from "react";
import type { AdminData } from "../useAdminData";
import Avatar from "../../ui/Avatar";
import PageHeader from "../../ui/PageHeader";
import { card } from "../../ui/styles";

export default function AccessTab({ data }: { data: AdminData }) {
  const { users, solutions } = data;
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = users.find((u) => u.id === selectedId) ?? users[0];

  if (!selected) {
    return (
      <>
        <PageHeader
          title="Accès aux solutions"
          sub="Choisissez les liens de solutions que chaque utilisateur est autorisé à voir."
        />
        <p className="text-sm text-muted">Aucun utilisateur pour le moment.</p>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Accès aux solutions"
        sub="Choisissez les liens de solutions que chaque utilisateur est autorisé à voir."
      />
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <div className={`${card} space-y-1 p-2`}>
          {users.map((u) => {
            const on = selected.id === u.id;
            return (
              <button
                key={u.id}
                onClick={() => setSelectedId(u.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  on ? "bg-brand-700 text-white" : "hover:bg-brand-50"
                }`}
              >
                <Avatar name={u.name} className={on ? "bg-white/20" : ""} />
                <div className="text-sm">
                  <div className="font-medium">{u.name}</div>
                  <div
                    className={`text-xs ${on ? "text-brand-100" : "text-muted"}`}
                  >
                    {u.solutions.length} solution
                    {u.solutions.length > 1 ? "s" : ""}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className={`${card} p-6`}>
          <h2 className="text-2xl">{selected.name}</h2>
          <p className="mb-5 text-sm text-muted">
            {selected.email} · {selected.department} · {selected.role}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {solutions.map((s) => {
              const on = selected.solutions.includes(s.id);
              return (
                <label
                  key={s.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    on
                      ? "border-brand-500/50 bg-brand-500/10"
                      : "border-line hover:bg-brand-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => data.toggleSolution(selected, s)}
                    className="mt-1 accent-brand-500"
                  />
                  <div>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs tabular-nums text-muted">
                      {s.url}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
