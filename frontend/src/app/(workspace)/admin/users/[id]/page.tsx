"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ActivityTable } from "@/components/activity-table";
import { Details, SolutionInitials } from "@/components/identity";
import { useLanguage } from "@/components/language";
import { Heading, Loading } from "@/components/ui";
import { api } from "@/lib/api";

export default function UserPage() {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const person = useQuery({
    queryKey: ["private", "user", id],
    queryFn: ({ signal }) => api.user(id, signal),
  });
  const assigned = useQuery({
    queryKey: ["private", "assigned", id],
    queryFn: ({ signal }) => api.assigned(id, signal),
  });
  const user = person.data;

  if (!user || !assigned.data || person.error || assigned.error)
    return <Loading queries={[person, assigned]} />;

  return (
    <>
      <Heading
        title={t("userDetails")}
        action={
          <Link className="btn" href="/admin/users">
            {t("backToUsers")}
          </Link>
        }
      />
      <Details user={user} />
      <h2>
        {t("explicitAssignments")}{" "}
        <span className="count">{assigned.data.length}</span>
      </h2>
      {user.role === "super_admin" && <p>{t("adminCatalogAccess")}</p>}
      {assigned.data.length ? (
        assigned.data.map((s) => (
          <div className="assigned" key={s.id}>
            <SolutionInitials title={s.title} />
            <strong data-private>{s.title}</strong>
          </div>
        ))
      ) : (
        <p>{t("noExplicitAssignments")}</p>
      )}
      <h2>{t("userHistory")}</h2>
      <ActivityTable key={id} userId={id} />
    </>
  );
}
