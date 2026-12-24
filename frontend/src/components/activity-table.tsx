"use client";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "./language";
import { Empty, Loading } from "./ui";
import { api } from "@/lib/api";
import type { MessageKey } from "@/lib/i18n";
import type { AuditEvent } from "@/lib/models";
import { useCollection } from "@/lib/queries";

const SIZE = 20;

// The user an access event was about is stored inside the details text.
export function recipient(details: string | null): string | null {
  try {
    const id = JSON.parse(details ?? "null")?.user_id;
    return typeof id === "string" ? id : null;
  } catch {
    return null;
  }
}

export function ActivityTable({ userId }: { userId?: string }) {
  const { t, locale } = useLanguage();
  const [page, setPage] = useState(1);
  const events = useQuery({
    queryKey: ["private", "activity", userId ?? "all", page],
    queryFn: ({ signal }) =>
      api.activity((page - 1) * SIZE, SIZE, signal, userId),
    placeholderData: keepPreviousData,
  });
  const users = useCollection("users");
  const solutions = useCollection("solutions");

  const queries = [events, users, solutions];
  const ready =
    events.data &&
    users.data &&
    solutions.data &&
    !queries.some((q) => q.error);

  const time = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
    dateStyle: "medium",
    timeStyle: "medium",
  });
  const deleted = (id: string) => t("activityDeleted", { id: id.slice(0, 8) });
  const userName = (id: string) =>
    users.data?.find((u) => u.id === id)?.fullname ?? deleted(id);
  const solutionName = (id: string) =>
    solutions.data?.find((s) => s.id === id)?.title ?? deleted(id);

  function target(event: AuditEvent) {
    if (!event.target_id) return "–";
    if (event.target_type === "user") return userName(event.target_id);
    if (event.target_type !== "solution") return "–";
    const other = recipient(event.details);
    const solution = solutionName(event.target_id);
    return other ? `${solution} → ${userName(other)}` : solution;
  }

  const total = events.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / SIZE));

  return (
    <>
      {!ready ? (
        <Loading queries={queries} />
      ) : !total ? (
        <Empty title={t("activityEmpty")} />
      ) : (
        <div className="panel table-wrap">
          <table aria-label={t("activity")}>
            <thead>
              <tr>
                <th>{t("activityTime")}</th>
                <th>{t("user")}</th>
                <th>{t("activityAction")}</th>
                <th>{t("activityTarget")}</th>
                <th>{t("activityResult")}</th>
              </tr>
            </thead>
            <tbody>
              {events.data.items.map((event) => (
                <tr key={event.id}>
                  <td>{time.format(new Date(event.timestamp))}</td>
                  <td data-label={t("user")} data-private>
                    {event.actor_user_id
                      ? userName(event.actor_user_id)
                      : t("activityAnonymous")}
                  </td>
                  <td data-label={t("activityAction")}>
                    {t(
                      `action_${event.action.replace(".", "_")}` as MessageKey,
                    )}
                  </td>
                  <td data-label={t("activityTarget")} data-private>
                    {target(event)}
                  </td>
                  <td data-label={t("activityResult")}>
                    {t(
                      event.result === "success"
                        ? "activitySuccess"
                        : "activityFailure",
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pages > 1 && (
            <div className="pagination">
              <span>
                {t("pageRange", {
                  start: (page - 1) * SIZE + 1,
                  end: Math.min(page * SIZE, total),
                  total,
                })}
              </span>
              <button
                className="icon"
                disabled={page === 1}
                aria-label={t("previousPage")}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft />
              </button>
              {page} / {pages}
              <button
                className="icon"
                disabled={page >= pages}
                aria-label={t("nextPage")}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
