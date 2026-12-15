// Same names as the FastAPI backend, so real data can replace the sample data.
export type Role = "Default" | "super_admin";

export type User = { id: string; fullname: string; email: string; role: Role };

export type Solution = { id: string; solution_name: string; url: string; description: string };

export type Access = { user_id: string; solution_id: string };

export type Log = { id: string; time: string; user: string; action: string; target: string };
