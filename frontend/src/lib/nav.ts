export const NAV = [
  { id: "dashboard", label: "Tableau de bord", icon: "grid" },
  { id: "users", label: "Utilisateurs et rôles", icon: "users" },
  { id: "access", label: "Accès aux solutions", icon: "key" },
  { id: "catalogue", label: "Catalogue des solutions", icon: "book" },
  { id: "active", label: "Utilisateurs actifs", icon: "pulse" },
  { id: "adminlogs", label: "Journal d'audit admin", icon: "shield" },
  { id: "userlogs", label: "Journal d'activité utilisateurs", icon: "list" },
] as const;

export type Tab = (typeof NAV)[number]["id"];
