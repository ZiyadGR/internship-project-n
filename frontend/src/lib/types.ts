export type Role = "Default" | "super_admin";

export type User = {
  id: number;
  name: string;
  email: string;
  department: string;
  role: Role;
  active: boolean;
  solutions: number[];
  last: string;
};

export type Solution = {
  id: number;
  name: string;
  url: string;
  category: string;
};

export type Log = {
  id: number;
  ts: string;
  actor: string;
  action: string;
  target: string;
  ip: string;
};
