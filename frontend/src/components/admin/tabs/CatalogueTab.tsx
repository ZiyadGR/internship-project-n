import { useState } from "react";
import type { AdminData } from "../useAdminData";
import PageHeader from "../../ui/PageHeader";
import Pill from "../../ui/Pill";
import { btnPrimary, card, input } from "../../ui/styles";

const EMPTY = { name: "", url: "", category: "" };

export default function CatalogueTab({ data }: { data: AdminData }) {
  const [form, setForm] = useState(EMPTY);
  const set =
    (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm({ ...form, [key]: e.target.value });

  return (
    <>
      <PageHeader
        title="Catalogue des solutions"
        sub="Toutes les solutions (liens) disponibles sur la plateforme."
      />
      <div
        className={`${card} mb-4 grid gap-2 p-4 sm:grid-cols-[1fr_1.5fr_1fr_auto]`}
      >
        <input
          className={input}
          placeholder="Nom"
          aria-label="Nom"
          value={form.name}
          onChange={set("name")}
        />
        <input
          className={input}
          placeholder="https://…"
          aria-label="Adresse"
          value={form.url}
          onChange={set("url")}
        />
        <input
          className={input}
          placeholder="Catégorie"
          aria-label="Catégorie"
          value={form.category}
          onChange={set("category")}
        />
        <button
          className={btnPrimary}
          onClick={() => data.addSolution(form) && setForm(EMPTY)}
        >
          Ajouter la solution
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.solutions.map((s) => {
          const count = data.users.filter((u) =>
            u.solutions.includes(s.id),
          ).length;
          return (
            <div key={s.id} className={`${card} p-5`}>
              <Pill>{s.category}</Pill>
              <h3 className="mt-3 text-xl">{s.name}</h3>
              <div className="mt-1 truncate text-xs tabular-nums text-muted">
                {s.url}
              </div>
              <div className="mt-4 text-sm text-muted">
                {count} utilisateur{count > 1 ? "s" : ""} y{" "}
                {count > 1 ? "ont" : "a"} accès
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
