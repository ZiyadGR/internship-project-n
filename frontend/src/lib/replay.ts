import { validDestination } from "./models";

const projectKey = process.env.NEXT_PUBLIC_OPENREPLAY_PROJECT_KEY?.trim();
const ingestPoint = process.env.NEXT_PUBLIC_OPENREPLAY_INGEST_POINT?.trim();
type Tracker = typeof import("@openreplay/tracker").tracker;
type EventName =
  | "login_success"
  | "session_restored"
  | "logout"
  | "solution_opened"
  | "access_granted"
  | "access_revoked"
  | "role_changed"
  | "browser_error"
  | "request_failed";
type Event = [EventName, { operation: string; status: number } | undefined];
type Recording = { owner: string; ready: boolean; queue: Event[] };
let sdk: Tracker | undefined;
let active: Recording | undefined;

export function track(name: EventName, details?: Event[1]) {
  if (!active) return;
  if (!active.ready) {
    if (active.queue.length < 30) active.queue.push([name, details]);
    return;
  }
  try {
    sdk?.event(name, details);
  } catch {
    /* Telemetry must never interrupt a workflow. */
  }
}

export function stopReplay() {
  active = undefined;
  try {
    sdk?.stop();
    sdk?.setUserID("");
  } catch {
    /* Unavailable recorder */
  }
}

// One owner per browser document. The SDK loads only after session confirmation.
// Identity checks also cancel an in-flight import or start on logout.
export async function startReplay(owner: string, fresh: boolean) {
  if (
    !projectKey ||
    !ingestPoint ||
    !validDestination(ingestPoint) ||
    active?.owner === owner
  )
    return;
  if (active) stopReplay();
  const session: Recording = { owner, ready: false, queue: [] };
  active = session;
  try {
    if (!sdk) {
      const { tracker } = await import("@openreplay/tracker");
      if (active !== session) return;
      tracker.configure({
        projectKey,
        ingestPoint,
        __DISABLE_SECURE_MODE:
          process.env.NODE_ENV === "development" &&
          ["localhost", "127.0.0.1"].includes(location.hostname),
        randomizeMaskLength: true,
        privateMode: true,
        defaultInputMode: 2,
        obscureTextEmails: true,
        obscureTextNumbers: true,
        domSanitizer: (node) =>
          node.matches("input, textarea, select, [data-private]") ? 2 : 0,
        captureSanitizer: (data) =>
          data.kind === "attribute" &&
          ["value", "title", "aria-label", "placeholder"].includes(data.name)
            ? null
            : data.value,
        network: {
          disabled: true,
          capturePayload: false,
          ignoreHeaders: true,
          sessionTokenHeader: false,
          sanitizer: () => null,
        },
        consoleMethods: [],
        captureExceptions: false,
        captureResourceTimings: false,
        capturePerformance: false,
        captureIFrames: false,
        analytics: { active: false },
        mouse: { disableClickmaps: true },
        urls: {
          urlSanitizer: () => location.origin + location.pathname,
          titleSanitizer: () => "Model Marketplace",
        },
        forceSingleTab: true,
      });
      sdk = tracker;
    }
    const result = await sdk.start({ forceNew: true });
    if (active !== session) return;
    if (!result.success) {
      stopReplay();
      return;
    }
    session.ready = true;
    sdk.setUserID(owner);
    track(fresh ? "login_success" : "session_restored");
    track(fresh ? "login_success" : "session_restored");
    for (const [name, details] of session.queue) track(name, details);
    session.queue = [];
  } catch {
    if (active === session) stopReplay();
  }
}
