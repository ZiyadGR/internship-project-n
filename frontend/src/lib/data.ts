import type { Log, Role, Solution, User } from "./types";

// Fake data used until a real backend is connected.

export const ROLES: Role[] = ["Administrateur", "Éditeur", "Lecteur"];

/** The administrator who is "logged in" on the admin panel. */
export const ADMIN_NAME = "Amara Okafor";
export const ADMIN_IP = "10.0.1.3";

export const SOLUTIONS0: Solution[] = [
  {
    id: 1,
    name: "Portail de facturation",
    url: "https://billing.example.com",
    category: "Finance",
  },
  {
    id: 2,
    name: "Suite analytique",
    url: "https://analytics.example.com",
    category: "Données",
  },
  {
    id: 3,
    name: "Espace RH",
    url: "https://hr.example.com",
    category: "Personnel",
  },
  {
    id: 4,
    name: "Centre de support",
    url: "https://support.example.com",
    category: "Opérations",
  },
  {
    id: 5,
    name: "Console de livraison",
    url: "https://release.example.com",
    category: "Ingénierie",
  },
];

export const USERS0: User[] = [
  {
    id: 1,
    name: "Amara Okafor",
    email: "amara@acme.io",
    role: "Administrateur",
    active: true,
    solutions: [1, 2, 3, 4, 5],
    last: "il y a 2 min",
  },
  {
    id: 2,
    name: "Lukas Brandt",
    email: "lukas@acme.io",
    role: "Éditeur",
    active: true,
    solutions: [2, 5],
    last: "il y a 14 min",
  },
  {
    id: 3,
    name: "Mei Tanaka",
    email: "mei@acme.io",
    role: "Lecteur",
    active: true,
    solutions: [1],
    last: "il y a 1 h",
  },
  {
    id: 4,
    name: "Sofia Reyes",
    email: "sofia@acme.io",
    role: "Éditeur",
    active: false,
    solutions: [3, 4],
    last: "il y a 3 jours",
  },
  {
    id: 5,
    name: "Omar Haddad",
    email: "omar@acme.io",
    role: "Lecteur",
    active: true,
    solutions: [4],
    last: "il y a 27 min",
  },
  {
    id: 6,
    name: "Ingrid Larsen",
    email: "ingrid@acme.io",
    role: "Lecteur",
    active: true,
    solutions: [],
    last: "il y a 5 h",
  },
];

const USER_ACTIVITY: [
  actor: string,
  action: string,
  target: string,
  ip: string,
][] = [
  ["Mei Tanaka", "connexion", "Console web", "10.0.4.21"],
  ["Mei Tanaka", "ouverture_solution", "Portail de facturation", "10.0.4.21"],
  ["Lukas Brandt", "connexion", "Console web", "10.0.2.8"],
  ["Lukas Brandt", "ouverture_solution", "Console de livraison", "10.0.2.8"],
  ["Omar Haddad", "connexion", "Console web", "10.0.7.90"],
  ["Omar Haddad", "ouverture_solution", "Centre de support", "10.0.7.90"],
  ["Amara Okafor", "export", "Suite analytique", "10.0.1.3"],
  ["Ingrid Larsen", "échec_connexion", "Console web", "10.0.9.14"],
  ["Sofia Reyes", "déconnexion", "Console web", "10.0.5.60"],
  ["Lukas Brandt", "ouverture_solution", "Suite analytique", "10.0.2.8"],
];

export const USERLOGS0: Log[] = USER_ACTIVITY.map(
  ([actor, action, target, ip], i) => ({
    id: i + 1,
    ts: `2025-06-12 ${String(8 + i).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}:00`,
    actor,
    action,
    target,
    ip,
  }),
);

export const ADMINLOGS0: Log[] = [
  {
    id: 1,
    ts: "2025-06-11 16:02:10",
    actor: ADMIN_NAME,
    action: "changement_rôle",
    target: "Lukas Brandt → Éditeur",
    ip: ADMIN_IP,
  },
  {
    id: 2,
    ts: "2025-06-11 16:05:44",
    actor: ADMIN_NAME,
    action: "attribution_solution",
    target: "Mei Tanaka · Portail de facturation",
    ip: ADMIN_IP,
  },
  {
    id: 3,
    ts: "2025-06-12 09:12:31",
    actor: ADMIN_NAME,
    action: "désactivation_utilisateur",
    target: "Sofia Reyes",
    ip: ADMIN_IP,
  },
];
