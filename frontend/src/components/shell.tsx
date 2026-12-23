"use client";
import { useLanguage, LanguageSelect } from "@/components/language";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import * as Dialog from "@radix-ui/react-dialog";
import {
  LayoutGrid,
  UserRound,
  PanelLeft,
  Menu,
  X,
  KeyRound,
  Users,
  ChartPie,
  History,
  Boxes,
  LogOut,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useSession, useUser } from "./session";
import { Brand, Theme } from "./ui";
import { Avatar } from "./identity";
import { roleName } from "@/lib/models";
import { errorKey } from "@/lib/api";
const sections = [
  {
    label: "workspace",
    items: [
      { href: "/", label: "mySolutions", icon: LayoutGrid },
      { href: "/profile", label: "myProfile", icon: UserRound },
    ],
  },
  {
    label: "administration",
    items: [
      { href: "/admin", label: "overview", icon: ChartPie },
      { href: "/admin/users", label: "users", icon: Users },
      { href: "/admin/solutions", label: "solutions", icon: Boxes },
      { href: "/admin/access", label: "access", icon: KeyRound },
      { href: "/admin/activity", label: "activity", icon: History },
    ],
  },
] as const;
export function Shell({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const user = useUser();
  const { signOut } = useSession();
  const [logoutError, setLogoutError] = useState<unknown>(null);
  const [small, setSmall] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const path = usePathname();
  const admin = user.role === "super_admin";
  const group = sections[path.startsWith("/admin") ? 1 : 0];
  const current =
    group.items.find((item) => item.href === path) ??
    group.items.find(
      (item) =>
        item.href === "/admin/users" && path.startsWith("/admin/users/"),
    );
  async function logout() {
    if (busy) return;
    setBusy(true);
    setLogoutError(null);
    try {
      await signOut();
    } catch (e) {
      setLogoutError(e);
      setBusy(false);
    }
  }
  const nav = (
    <>
      <div className="brand-row">
        <Brand />
        <button
          className="icon mobile"
          aria-label={t("closeNavigation")}
          onClick={() => setOpen(false)}
        >
          <X />
        </button>
      </div>
      <nav aria-label={t("mainNavigation")}>
        {sections.slice(0, admin ? 2 : 1).map((section) => (
          <div key={section.label} className="nav-group">
            <h2>{t(section.label)}</h2>
            {section.items.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="nav-item"
                aria-current={path === href ? "page" : undefined}
                aria-label={t(label)}
                title={t(label)}
                onClick={() => setOpen(false)}
              >
                <Icon />
                <span>{t(label)}</span>
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar-foot">
        <button
          className="nav-item"
          aria-label={t("logout")}
          title={t("logout")}
          onClick={logout}
          disabled={busy}
        >
          <LogOut />
          <span>{t("logout")}</span>
        </button>
      </div>
    </>
  );
  return (
    <div className={small ? "shell compact" : "shell"}>
      <a href="#main" className="skip">
        {t("skip")}
      </a>
      <aside className="sidebar">{nav}</aside>
      {logoutError != null && (
        <div className="toast error" role="alert" data-private>
          {t(errorKey(logoutError))}
          <button
            className="icon"
            onClick={() => setLogoutError(null)}
            aria-label={t("dismiss")}
          >
            <X />
          </button>
        </div>
      )}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="overlay" />
          <Dialog.Content
            aria-describedby={undefined}
            className="sidebar mobile-nav"
          >
            <Dialog.Title className="sr-only">{t("navigation")}</Dialog.Title>
            {nav}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <div className="workspace">
        <div className="topbar">
          <button
            className="icon desktop"
            onClick={() => setSmall(!small)}
            aria-label={small ? t("expandSidebar") : t("collapseSidebar")}
          >
            <PanelLeft />
          </button>
          <button
            className="icon mobile"
            onClick={() => setOpen(true)}
            aria-label={t("openNavigation")}
            aria-expanded={open}
          >
            <Menu />
          </button>
          <span className="divider" />
          <div className="crumb">
            <span>{t(group.label)}</span>
            <ChevronRight />
            <strong>{current && t(current.label)}</strong>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <LanguageSelect />
            <Theme />
            <span className="divider" />
            <Dropdown.Root>
              <Dropdown.Trigger
                className="profile-trigger"
                aria-label={t("profileMenu")}
              >
                <Avatar user={user} />
                <ChevronDown />
              </Dropdown.Trigger>
              <Dropdown.Portal>
                <Dropdown.Content
                  align="end"
                  sideOffset={10}
                  className="dropdown"
                >
                  <div className="menu-info" data-private>
                    <strong>{user.fullname}</strong>
                    <small>{roleName(user.role, t)}</small>
                  </div>
                  <Dropdown.Item asChild>
                    <Link href="/profile">
                      <UserRound />
                      {t("myProfile")}
                    </Link>
                  </Dropdown.Item>
                  <Dropdown.Item disabled={busy} onSelect={logout}>
                    <LogOut />
                    {t("logout")}
                  </Dropdown.Item>
                </Dropdown.Content>
              </Dropdown.Portal>
            </Dropdown.Root>
          </div>
        </div>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
