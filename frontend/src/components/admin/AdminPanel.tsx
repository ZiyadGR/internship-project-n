"use client";

import { useState } from "react";
import { NAV, type Tab } from "@/lib/nav";
import Sidebar from "./Sidebar";
import { useAdminData } from "./useAdminData";
import DashboardTab from "./tabs/DashboardTab";
import UsersTab from "./tabs/UsersTab";
import AccessTab from "./tabs/AccessTab";
import CatalogueTab from "./tabs/CatalogueTab";
import ActiveUsersTab from "./tabs/ActiveUsersTab";
import LogsTab from "./tabs/LogsTab";

export default function AdminPanel() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [q, setQ] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const data = useAdminData();

  const go = (t: Tab) => {
    setTab(t);
    setQ("");
  };
  const current = NAV.find((n) => n.id === tab)!;

  return (
    <div className="flex min-h-screen">
      <Sidebar
        tab={tab}
        onSelect={go}
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
      />

      <main className="min-w-0 flex-1">
        {/* Phone layout: the sidebar becomes a row of tabs. */}
        <div className="flex gap-1 overflow-x-auto bg-brand-900 p-2 md:hidden">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs ${
                tab === n.id ? "bg-white/15 text-white" : "text-brand-100/70"
              }`}
            >
              {n.label}
            </button>
          ))}
        </div>

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-[#f3f8f4]/85 px-6 py-3 text-sm backdrop-blur md:px-10">
          <span className="text-muted">
            OCP Model Marketplace <span className="mx-1 text-muted/50">/</span>
            <span className="font-medium text-ink">{current.label}</span>
          </span>
          <span className="flex items-center gap-2 text-xs text-muted">
            <span className="h-2 w-2 animate-pulse rounded-full bg-brand-400" />
            Système opérationnel
          </span>
        </div>

        <div key={tab} className="page mx-auto max-w-6xl px-6 py-10 md:px-10">
          {tab === "dashboard" && <DashboardTab data={data} />}
          {tab === "users" && <UsersTab data={data} q={q} onSearch={setQ} />}
          {tab === "access" && <AccessTab data={data} />}
          {tab === "catalogue" && <CatalogueTab data={data} />}
          {tab === "active" && <ActiveUsersTab data={data} />}
          {tab === "adminlogs" && (
            <LogsTab kind="admin" rows={data.adminLogs} q={q} onSearch={setQ} />
          )}
          {tab === "userlogs" && (
            <LogsTab kind="user" rows={data.userLogs} q={q} onSearch={setQ} />
          )}
        </div>
      </main>
    </div>
  );
}
