"use client";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLanguage } from "./language";
import { Feedback } from "./ui";
import { api } from "@/lib/api";
import type { MessageKey } from "@/lib/i18n";
import type { AuditEvent } from "@/lib/models";

// Quotes each cell, and stops Excel from running text as a formula.
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function ActivityExport({
  userName,
  target,
}: {
  userName: (id: string) => string;
  target: (event: AuditEvent) => string;
}) {
  const { t } = useLanguage();
  const [since, setSince] = useState("");

  const download = useMutation({
    mutationFn: async () => {
      const start = since
        ? new Date(since + "T00:00:00").toISOString()
        : undefined;
      // A fixed end time keeps the pages stable while new events arrive.
      const end = new Date().toISOString();
      const items: AuditEvent[] = [];
      let total = 0;
      do {
        const page = await api.activityRange(items.length, end, start);
        if (!page.items.length) break;
        items.push(...page.items);
        total = page.total;
      } while (items.length < total);

      const rows = [
        ["time", "result", "user", "action", "target"],
        ...items.map((event) => [
          event.timestamp,
          event.result,
          event.actor_user_id
            ? userName(event.actor_user_id)
            : t("activityAnonymous"),
          t(`action_${event.action.replace(".", "_")}` as MessageKey),
          target(event),
        ]),
      ];
      const csv = rows.map((row) => row.map(cell).join(",")).join("\r\n");
      const url = URL.createObjectURL(
        new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `activity-${since || "all"}.csv`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
  });

  return (
    <div className="terminal-tools">
      <label>
        {t("exportSince")}{" "}
        <input
          type="date"
          value={since}
          max={new Date().toLocaleDateString("sv-SE")}
          onChange={(e) => setSince(e.target.value)}
        />
      </label>
      <button
        type="button"
        disabled={download.isPending}
        onClick={() => download.mutate()}
      >
        {t("exportCsv")}
      </button>
      <Feedback error={download.error} />
    </div>
  );
}