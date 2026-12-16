import type { Log, Role, Solution, User } from "./types";

export const ROLES: Role[] = ["Administrateur", "Éditeur", "Lecteur"];

// TODO: replace with the logged-in admin once login is connected.
export const ADMIN_NAME = "Administrateur";
export const ADMIN_IP = "";

// Empty on purpose: real data now comes from the API (see lib/api.ts).
export const SOLUTIONS0: Solution[] = [];
export const USERS0: User[] = [];
export const USERLOGS0: Log[] = [];
export const ADMINLOGS0: Log[] = [];
