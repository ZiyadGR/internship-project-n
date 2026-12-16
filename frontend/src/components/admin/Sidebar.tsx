import Link from "next/link";
import { NAV, type Tab } from "@/lib/nav";
import { ADMIN_NAME } from "@/lib/data";
import BrandMark from "../ui/BrandMark";
import Icon from "../ui/icons";
import Avatar from "../ui/Avatar";

type Props = {
  tab: Tab;
  onSelect: (t: Tab) => void;
  collapsed: boolean;
  onToggle: () => void;
};

export default function Sidebar({ tab, onSelect, collapsed, onToggle }: Props) {
  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-white/10 bg-gradient-to-b from-brand-900 to-[#071f15] text-brand-100/70 transition-[width] duration-300 ease-out md:flex ${
        collapsed ? "w-[76px]" : "w-72"
      }`}
    >
      <div className="flex items-center gap-3 px-5 py-6">
        <BrandMark className="h-9 w-9 shrink-0 text-brand-300" />
        {!collapsed && (
          <div className="whitespace-nowrap">
            <div className="font-serif text-xl font-bold leading-none text-white">
              OCP
            </div>
            <div className="mt-1 text-[11px] uppercase tracking-widest text-brand-100/50">
              Model Marketplace
            </div>
          </div>
        )}
      </div>

      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3"
        aria-label="Administration"
      >
        {NAV.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              title={item.label}
              aria-current={active ? "page" : undefined}
              className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                active
                  ? "bg-white/10 text-white"
                  : "hover:bg-white/5 hover:text-white"
              }`}
            >
              {active && (
                <span className="absolute left-0 top-2.5 h-5 w-0.5 rounded bg-brand-300" />
              )}
              <span className="text-brand-300">
                <Icon name={item.icon} />
              </span>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <Avatar name={ADMIN_NAME} className="bg-white/10" />
          {!collapsed && (
            <div className="min-w-0 text-sm leading-tight">
              <div className="truncate text-white">{ADMIN_NAME}</div>
              <div className="text-xs text-brand-100/50">Administrateur</div>
            </div>
          )}
        </div>
        <Link
          href="/"
          title="Se déconnecter"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/5 hover:text-white"
        >
          <Icon name="out" />
          {!collapsed && <span>Se déconnecter</span>}
        </Link>
        <button
          onClick={onToggle}
          title={collapsed ? "Agrandir le menu" : "Réduire le menu"}
          aria-label={collapsed ? "Agrandir le menu" : "Réduire le menu"}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/5 hover:text-white"
        >
          <span
            className={`transition-transform ${collapsed ? "rotate-180" : ""}`}
          >
            <Icon name="chevrons" />
          </span>
          {!collapsed && <span>Réduire</span>}
        </button>
      </div>
    </aside>
  );
}
