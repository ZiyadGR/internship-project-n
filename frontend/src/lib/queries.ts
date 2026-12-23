import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";

export function useCollection<
  K extends "users" | "solutions" | "mine" | "assignments",
>(key: K) {
  type Result = Awaited<ReturnType<(typeof api)[K]>>;
  return useQuery<Result>({
    queryKey: ["private", key],
    queryFn: ({ signal }) => api[key](signal) as Promise<Result>,
  });
}
export function useRefresh() {
  const client = useQueryClient();
  return (...keys: string[]) =>
    Promise.all(
      keys.map((key) =>
        client.invalidateQueries({ queryKey: ["private", key] }),
      ),
    );
}
