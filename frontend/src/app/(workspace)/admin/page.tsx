"use client";
import { useLanguage } from "@/components/language";
import Link from "next/link";
import { ArrowRight, Users, Boxes, KeyRound, ShieldCheck } from "lucide-react";
import { Heading, Loading } from "@/components/ui";
import { Person, SolutionInitials } from "@/components/identity";
import { useCollection } from "@/lib/queries";
import { sorted, formatDate } from "@/lib/models";
export default function Overview() {
  const { t, locale } = useLanguage();
  const people = useCollection("users"),
    catalog = useCollection("solutions"),
    grants = useCollection("assignments");
  const heading = (
    <Heading title={t("adminOverview")} subtitle={t("adminSubtitle")} />
  );
  const users = people.data,
    solutions = catalog.data,
    assignments = grants.data;
  const queries = [people, catalog, grants];
  if (!users || !solutions || !assignments || queries.some((q) => q.error))
    return (
      <>
        {heading}
        <Loading queries={queries} />
      </>
    );
  const totals = [
    { label: t("users"), amount: users.length, icon: Users },
    {
      label: t("administrators"),
      amount: users.filter((u) => u.role === "super_admin").length,
      icon: ShieldCheck,
    },
    { label: t("solutions"), amount: solutions.length, icon: Boxes },
    { label: t("assignments"), amount: assignments.length, icon: KeyRound },
  ];
  return (
    <>
      {heading}
      <div className="metrics">
        {totals.map(({ label, amount, icon: Icon }) => (
          <div className="panel" key={label}>
            <div>
              <Icon />
              {label}
            </div>
            <strong>{amount}</strong>
          </div>
        ))}
      </div>
      <div className="shortcuts">
        {[
          ["users", t("manageUsers")],
          ["solutions", t("manageSolutions")],
          ["access", t("manageAccess")],
        ].map(([path, label]) => (
          <Link key={path} className="btn" href={"/admin/" + path}>
            {label}
            <ArrowRight />
          </Link>
        ))}
      </div>
      <div className="recent">
        <section className="panel">
          <h2>{t("recentUsers")}</h2>
          {sorted(users, "newest", (u) => u.fullname)
            .slice(0, 5)
            .map((u) => (
              <div className="recent-row" key={u.id}>
                <Person user={u} />
                <small>{formatDate(u.created_at, locale)}</small>
              </div>
            ))}
          {!users.length && <p>{t("noUsers")}</p>}
        </section>
        <section className="panel">
          <h2>{t("recentSolutions")}</h2>
          {sorted(solutions, "newest", (s) => s.title)
            .slice(0, 5)
            .map((s) => (
              <div className="recent-row" key={s.id}>
                <div className="person">
                  <SolutionInitials title={s.title} />
                  <strong data-private>{s.title}</strong>
                </div>
                <small>{formatDate(s.created_at, locale)}</small>
              </div>
            ))}
          {!solutions.length && <p>{t("noSolutions")}</p>}
        </section>
      </div>
    </>
  );
}
