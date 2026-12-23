"use client";
import { useLanguage } from "@/components/language";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { startReplay, stopReplay, track } from "@/lib/replay";
import type { User, Login } from "@/lib/models";
import { CheckCircle2, X } from "lucide-react";
import type { MessageKey } from "@/lib/i18n";
import { Failure, Skeleton } from "./ui";

type Session = {
  user: User | null;
  signIn: (values: Login) => Promise<void>;
  signOut: () => Promise<void>;
  notify: (text: MessageKey) => void;
  expired: boolean;
};
const Context = createContext<Session | null>(null);
export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing session provider");
  return value;
}
export function useUser() {
  const { user } = useSession();
  if (!user) throw new Error("No active user");
  return user;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, staleTime: 15000 },
          mutations: { retry: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <SessionGate>{children}</SessionGate>
    </QueryClientProvider>
  );
}

const key = ["session"];
function SessionGate({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const router = useRouter();
  const path = usePathname();
  const publicPage = path === "/login" || path === "/register";
  const client = useQueryClient();
  const [expired, setExpired] = useState(false);
  const [notice, notify] = useState<MessageKey | null>(null);
  const fresh = useRef(false);
  const channel = useRef<BroadcastChannel | null>(null);
  const clearPrivate = useCallback(
    (endRecording = true) => {
      if (endRecording) stopReplay();
      void client.cancelQueries({ queryKey: ["private"] });
      client.removeQueries({ queryKey: ["private"] });
      client.getMutationCache().clear();
    },
    [client],
  );

  const reset = useCallback(
    (expired: boolean) => {
      clearPrivate();
      void client.cancelQueries({ queryKey: key });
      client.setQueryData(key, null);
      setExpired(expired);
      notify(null);
      fresh.current = false;
    },
    [client, clearPrivate],
  );

  const session = useQuery({
    queryKey: key,
    queryFn: async ({ signal }) => {
      const previous = client.getQueryData<User | null>(key);
      try {
        const profile = await api.me(signal);
        if (
          !signal.aborted &&
          previous &&
          (previous.id !== profile.id || previous.role !== profile.role)
        )
          clearPrivate(previous.id !== profile.id);
        return profile;
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) throw error;
        if (previous && !signal.aborted) {
          clearPrivate();
          setExpired(true);
        }
        return null;
      }
    },
    refetchOnWindowFocus: "always",
    refetchInterval: (query) => (query.state.data ? 60000 : false),
  });
  const user = session.data ?? null;

  useEffect(() => {
    const expire = () => reset(true);
    const refresh = () => {
      void client.invalidateQueries({ queryKey: key });
    };
    window.addEventListener("session-expired", expire);
    window.addEventListener("refresh-role", refresh);
    if (typeof BroadcastChannel !== "undefined") {
      channel.current = new BroadcastChannel("astra-session");
      channel.current.onmessage = () => {
        reset(false);
        refresh();
      };
    }
    return () => {
      window.removeEventListener("session-expired", expire);
      window.removeEventListener("refresh-role", refresh);
      channel.current?.close();
    };
  }, [client, reset]);

  useEffect(() => {
    if (session.isPending || session.isError) return;
    if (!user && !publicPage) router.replace("/login");
    else if (
      user &&
      (publicPage || (path.startsWith("/admin") && user.role !== "super_admin"))
    )
      router.replace("/");
  }, [session.isPending, session.isError, path, publicPage, user, router]);

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => notify(null), 4000);
    return () => clearTimeout(timeout);
  }, [notice]);

  async function signIn(values: Login) {
    await client.cancelQueries({ queryKey: key });
    const logged = await api.login(values);
    const verified = await api.me().catch((error) => {
      if (error instanceof ApiError && error.status === 401)
        throw new ApiError(
          401,
          "Could not restore your session. Check your browser’s cookie settings.",
        );
      throw error;
    });
    clearPrivate();
    setExpired(false);
    fresh.current = logged.id === verified.id;
    client.setQueryData(key, verified);
    channel.current?.postMessage("changed");
  }
  async function signOut() {
    await api.logout();
    track("logout");
    reset(false);
    channel.current?.postMessage("changed");
  }
  if (session.isError && !user)
    return (
      <main className="center-screen">
        <Failure query={session} />
      </main>
    );
  const redirecting =
    (publicPage && user) ||
    (!publicPage && !user) ||
    (path.startsWith("/admin") && user?.role !== "super_admin");
  if (session.isPending || redirecting)
    return (
      <main className="center-screen">
        <Skeleton />
      </main>
    );
  return (
    <Context.Provider value={{ user, signIn, signOut, notify, expired }}>
      {user && <Replay id={user.id} freshRef={fresh} />}
      <div key={user ? user.id + user.role : "guest"}>{children}</div>
      {notice && (
        <div className="toast" role="status">
          <CheckCircle2 />
          {t(notice)}
          <button
            className="icon"
            aria-label={t("dismiss")}
            onClick={() => notify(null)}
          >
            <X />
          </button>
        </div>
      )}
    </Context.Provider>
  );
}

function Replay({
  id,
  freshRef,
}: {
  id: string;
  freshRef: React.RefObject<boolean>;
}) {
  useEffect(() => {
    void startReplay(id, freshRef.current);
    freshRef.current = false;
    const onError = () => track("browser_error");
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onError);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onError);
    };
  }, [id, freshRef]);
  return null;
}
