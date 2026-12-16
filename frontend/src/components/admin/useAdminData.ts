import { useEffect, useState } from "react";
import { ADMIN_IP, ADMIN_NAME } from "@/lib/data";
import { api } from "@/lib/api";
import type { Log, Role, Solution, User } from "@/lib/types";
import { now } from "@/lib/utils";

/** All admin-panel data and the actions that change it (each action writes to the audit log). */
export function useAdminData() {
  const [users, setUsers] = useState<User[]>([]);
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [adminLogs, setAdminLogs] = useState<Log[]>([]);
  const [userLogs, setUserLogs] = useState<Log[]>([]);

  useEffect(() => {
    api.users().then(setUsers).catch(console.error);
    api.solutions().then(setSolutions).catch(console.error);
    api.adminLogs().then(setAdminLogs).catch(console.error);
    api.userLogs().then(setUserLogs).catch(console.error);
  }, []);

  const audit = (action: string, target: string) =>
    setAdminLogs((l) => [
      {
        id: l.length + 1,
        ts: now(),
        actor: ADMIN_NAME,
        action,
        target,
        ip: ADMIN_IP,
      },
      ...l,
    ]);

  const updateUser = (id: number, change: (u: User) => User) =>
    setUsers((us) => us.map((u) => (u.id === id ? change(u) : u)));

  const setRole = (u: User, role: Role) => {
    updateUser(u.id, (x) => ({ ...x, role }));
    audit("changement_rôle", `${u.name} → ${role}`);
  };

  const toggleSolution = (u: User, s: Solution) => {
    const has = u.solutions.includes(s.id);
    updateUser(u.id, (x) => ({
      ...x,
      solutions: has
        ? x.solutions.filter((i) => i !== s.id)
        : [...x.solutions, s.id],
    }));
    audit(
      has ? "retrait_solution" : "attribution_solution",
      `${u.name} · ${s.name}`,
    );
  };

  const toggleActive = (u: User) => {
    updateUser(u.id, (x) => ({ ...x, active: !x.active }));
    audit(
      u.active ? "désactivation_utilisateur" : "activation_utilisateur",
      u.name,
    );
  };

  /** Returns true when the solution was added. */
  const addSolution = (form: {
    name: string;
    url: string;
    category: string;
  }) => {
    if (!form.name || !form.url) return false;
    setSolutions((s) => [
      ...s,
      {
        id: Math.max(0, ...s.map((x) => x.id)) + 1,
        ...form,
        category: form.category || "Général",
      },
    ]);
    audit("création_solution", form.name);
    return true;
  };

  return {
    users,
    solutions,
    adminLogs,
    userLogs,
    setRole,
    toggleSolution,
    toggleActive,
    addSolution,
  };
}

export type AdminData = ReturnType<typeof useAdminData>;
