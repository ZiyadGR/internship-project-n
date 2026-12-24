"use client";
import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { recipient } from "./activity-table";
import { useLanguage } from "./language";
import { Loading } from "./ui";
import { api } from "@/lib/api";
import type { MessageKey } from "@/lib/i18n";
import type { AuditEvent } from "@/lib/models";
import { ActivityExport } from "./activity-export";

export function ActivityConsole() {
  const { t, locale } = useLanguage();
  const screen = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const events = useQuery({
    queryKey: ["private", "activity", "live"],
    queryFn: ({ signal }) => api.activity(0, 100, signal),
    refetchInterval: 3000,
  });
  const users = useQuery({
    queryKey: ["private", "users"],
    queryFn: ({ signal }) => api.users(signal),
    refetchInterval: 15000,
  });
  const solutions = useQuery({
    queryKey: ["private", "solutions"],
    queryFn: ({ signal }) => api.solutions(signal),
    refetchInterval: 15000,
  });

  const newest = events.data?.items[0]?.id;
  const ready = !!(events.data && users.data && solutions.data);

  // Stay at the bottom, unless the admin scrolled up to read.
  useEffect(() => {
    const box = screen.current;
    if (box && follow.current) box.scrollTop = box.scrollHeight;
  }, [newest, ready]);

  if (!events.data || !users.data || !solutions.data)
    return <Loading queries={[events, users, solutions]} />;

  const deleted = (id: string) => t("activityDeleted", { id: id.slice(0, 8) });
  const userName = (id: string) =>
    users.data.find((u) => u.id === id)?.fullname ?? deleted(id);

  function target(event: AuditEvent) {
    if (!event.target_id) return "";
    if (event.target_type === "user") return userName(event.target_id);
    const title =
      solutions.data?.find((s) => s.id === event.target_id)?.title ??
      deleted(event.target_id);
    const other = recipient(event.details);
    return other ? `${title} → ${userName(other)}` : title;
  }

  const time = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
    dateStyle: "short",
    timeStyle: "medium",
  });

  return (
    <div className="terminal">
    <ActivityExport userName={userName} target={target} />
      <div
        ref={screen}
        className="terminal-screen"
        role="log"
        aria-label={t("activity")}
        tabIndex={0}
        data-private
        onScroll={(e) => {
          const box = e.currentTarget;
          follow.current =
            box.scrollHeight - box.scrollTop - box.clientHeight < 40;
        }}
      >
        {!events.data.items.length && <p>{t("activityEmpty")}</p>}
        {[...events.data.items].reverse().map((event) => (
          <p key={event.id}>
            {time.format(new Date(event.timestamp))}{"  "}
            <span className={event.result}>
              {event.result === "success" ? "[ OK ]" : "[FAIL]"}
            </span>{"  "}
            {event.actor_user_id
              ? userName(event.actor_user_id)
              : t("activityAnonymous")}
            {": "}
            {t(`action_${event.action.replace(".", "_")}` as MessageKey)}{" "}
            {target(event)}
          </p>
        ))}
        {events.error && <p className="failure">Connection lost, retrying...</p>}
      </div>
    </div>
  );
}