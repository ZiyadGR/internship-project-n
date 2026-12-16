import type { AdminData } from "../useAdminData";
import { LaunchesChart, RoleDonut } from "./charts";
import Icon, { type IconName } from "../../ui/icons";
import PageHeader from "../../ui/PageHeader";
import { card } from "../../ui/styles";

const LAUNCHES_PER_WEEK: number[] = [];

type Stat = { label: string; value: number; icon: IconName };

export default function DashboardTab({ data }: { data: AdminData }) {
  const { users, solutions, adminLogs, userLogs } = data;
  const active = users.filter((u) => u.active);

  const stats: Stat[] = [
    { label: "Utilisateurs", value: users.length, icon: "users" },
    { label: "Actifs maintenant", value: active.length, icon: "pulse" },
    { label: "Solutions", value: solutions.length, icon: "book" },
    { label: "Actions admin (24 h)", value: adminLogs.length, icon: "shield" },
  ];

  const mostAssigned = solutions
    .map((sol) => ({
      sol,
      n: users.filter((u) => u.solutions.includes(sol.id)).length,
    }))
    .sort((a, b) => b.n - a.n);

  const recent = [...adminLogs, ...userLogs]
    .sort((a, b) => b.ts.localeCompare(a.ts))
    .slice(0, 5);

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        sub="Vue statistique de l'application. Intégrez votre outil d'analyse ci-dessous."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`${card} p-5`}>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/10 text-brand-600">
              <Icon name={s.icon} />
            </span>
            <div className="mt-4 font-serif text-4xl font-semibold">
              {s.value}
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider text-muted">
              {s.label}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className={`${card} p-6 lg:col-span-2`}>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl">Lancements de solutions</h3>
              <p className="text-sm text-muted">12 dernières semaines</p>
            </div>
            <span className="font-serif text-3xl font-semibold text-brand-500">
              {LAUNCHES_PER_WEEK.reduce((a, b) => a + b, 0)}
            </span>
          </div>
          <LaunchesChart values={LAUNCHES_PER_WEEK} />
        </div>

        <div className={`${card} p-6`}>
          <h3 className="text-xl">Utilisateurs par rôle</h3>
          <RoleDonut users={users} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className={`${card} p-6`}>
          <h3 className="text-xl">Solutions les plus attribuées</h3>
          <div className="mt-4 space-y-4">
            {mostAssigned.map(({ sol, n }) => (
              <div key={sol.id}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{sol.name}</span>
                  <span className="text-muted">{n}</span>
                </div>
                <div className="h-2 rounded-full bg-brand-900/10">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-300 transition-all duration-700"
                    style={{
                      width: `${users.length ? (n / users.length) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`${card} p-6`}>
          <h3 className="text-xl">Activité récente</h3>
          <ul className="mt-4 space-y-3">
            {recent.map((l) => (
              <li
                key={l.ts + l.actor + l.action}
                className="flex items-start gap-3 text-sm"
              >
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                <div>
                  <div>
                    <span className="font-medium">{l.actor}</span> ·{" "}
                    {l.action.replace(/_/g, " ")}
                  </div>
                  <div className="text-xs text-muted">
                    {l.target} — {l.ts}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 grid min-h-40 place-items-center rounded-2xl border-2 border-dashed border-brand-700/20 p-8 text-center">
        <div>
          <h3 className="text-xl">Emplacement du tableau de bord analytique</h3>
          <p className="mt-1 text-sm text-muted">
            Intégrez Grafana, Metabase ou Looker ici via un iframe.
          </p>
        </div>
      </div>
    </>
  );
}
