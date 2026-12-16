"use client";

import Link from "next/link";
import { useState } from "react";
import { SOLUTIONS0, USERS0 } from "@/lib/data";
import type { User } from "@/lib/types";
import Brand from "../ui/Brand";
import Icon from "../ui/icons";
import Pill from "../ui/Pill";
import { card, input } from "../ui/styles";
import SolutionCard from "./SolutionCard";

const GUEST: User = {
  id: 0,
  name: "Invité",
  email: "",
  department: "Digital manufacturing",
  role: "Default",
  active: false,
  solutions: [],
  last: "",
};

export default function UserHome({ userId }: { userId?: number }) {
  const me = USERS0.find((u) => u.id === userId) ?? USERS0[0] ?? GUEST;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Toutes");

  const mine = SOLUTIONS0.filter((s) => me.solutions.includes(s.id));
  const categories = [
    "Toutes",
    ...Array.from(new Set(mine.map((s) => s.category))),
  ];
  const shown = mine.filter(
    (s) =>
      (cat === "Toutes" || s.category === cat) &&
      (s.name + s.category).toLowerCase().includes(q.toLowerCase()),
  );
  const hour = new Date().getHours();

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-3 bg-brand-900 px-6 py-4 md:px-10">
        <Brand tone="light" />
        <div className="flex items-center gap-4 text-sm text-brand-100">
          <span className="hidden sm:inline">{me.name}</span>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-1.5 transition-colors hover:bg-white/10"
          >
            <Icon name="out" size={16} /> Se déconnecter
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-500 px-6 pb-20 pt-14 text-white md:px-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-300/15 blur-3xl" />
          <div className="page relative mx-auto max-w-6xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-200">
              Accueil
            </p>
            <h1 suppressHydrationWarning className="mt-3 text-4xl md:text-5xl">
              {hour < 18 ? "Bonjour" : "Bonsoir"}, {me.name.split(" ")[0]}.
            </h1>
            <p className="mt-3 max-w-xl text-brand-100/80">
              Retrouvez ici les solutions.
            </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Pill cls="bg-white/15 text-white">{me.role}</Pill>
            <Pill cls="bg-white/15 text-white">
              {mine.length} solution{mine.length > 1 ? "s" : ""}
            </Pill>
          </div>
        </div>
      </section>

      <main className="page mx-auto -mt-10 max-w-6xl px-6 pb-16 md:px-10">
        <div
          className={`${card} relative z-10 mb-6 flex flex-wrap items-center gap-3 p-3`}
        >
          <input
            className={`${input} !w-64`}
            placeholder="Rechercher une solution…"
            aria-label="Rechercher une solution"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full px-3 py-1 text-sm transition active:scale-95 ${
                  cat === c
                    ? "bg-brand-600 text-white"
                    : "bg-brand-500/10 text-brand-700 hover:bg-brand-500/20"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-brand-700/20 p-12 text-center">
            <h3 className="text-xl">Aucune solution disponible</h3>
            <p className="mt-1 text-sm text-muted">
              Contactez un administrateur pour obtenir un accès.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((s) => (
              <SolutionCard key={s.id} solution={s} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
