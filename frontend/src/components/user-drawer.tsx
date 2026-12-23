"use client";
import { useLanguage } from "@/components/language";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Link from "next/link";
import { Trash2, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { roleName } from "@/lib/models";
import { track } from "@/lib/replay";
import { useRefresh } from "@/lib/queries";
import { Modal, Loading } from "./ui";
import { useUser } from "./session";
import { Details, SolutionInitials } from "./identity";
import { Confirm } from "./confirm";

export function UserDrawer({
  id,
  close,
  manage = false,
}: {
  id: string;
  close: () => void;
  manage?: boolean;
}) {
  const { t } = useLanguage();
  const me = useUser();
  const refresh = useRefresh();
  const [confirm, set] = useState<"role" | "delete" | null>(null);
  const person = useQuery({
    queryKey: ["private", "user", id],
    queryFn: ({ signal }) => api.user(id, signal),
  });
  const assigned = useQuery({
    queryKey: ["private", "assigned", id],
    queryFn: ({ signal }) => api.assigned(id, signal),
  });
  const user = person.data;
  const role = user?.role === "Default" ? "super_admin" : "Default";
  const editable = user && user.id !== me.id && manage;
  return (
    <Modal title={t("userDetails")} drawer close={close}>
      {!user || !assigned.data || person.error || assigned.error ? (
        <Loading queries={[person, assigned]} />
      ) : (
        <>
          <Details user={user} />
          <Link
            className="btn"
            href={`/admin/users/${user.id}`}
            onClick={close}
          >
            {t("viewHistory")}
          </Link>
          <h3>
            {t("explicitAssignments")}{" "}
            <span className="count">{assigned.data.length}</span>
          </h3>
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
          {editable && (
            <div className="actions">
              <button className="btn" onClick={() => set("role")}>
                <ShieldCheck />
                {t("changeRole")}
              </button>
              <button className="btn destructive" onClick={() => set("delete")}>
                <Trash2 />
                {t("deleteUser")}
              </button>
            </div>
          )}
          {editable && confirm === "role" && (
            <Confirm
              title={t("confirmRole")}
              action={t("changeRole")}
              danger={role === "Default"}
              close={() => set(null)}
              description={
                t("roleChangePrompt", {
                  user: user.fullname,
                  current: roleName(user.role, t),
                  next: roleName(role, t),
                }) +
                " " +
                (role === "Default"
                  ? t("demotionImpact")
                  : t("promotionImpact"))
              }
              success="roleSaved"
              run={async () => {
                await api.role(id, role);
                track("role_changed");
                await refresh("users", "user");
              }}
            />
          )}
          {editable && confirm === "delete" && (
            <Confirm
              title={t("confirmDeleteUser")}
              action={t("deleteUser")}
              close={() => set(null)}
              description={t("deleteUserImpact", { user: user.fullname })}
              success="userDeleted"
              done={close}
              run={async () => {
                await api.deleteUser(id);
                void refresh("users", "assignments");
              }}
            />
          )}
        </>
      )}
    </Modal>
  );
}
