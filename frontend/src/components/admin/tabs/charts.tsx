import { ROLES } from "@/lib/data";
import type { User } from "@/lib/types";

const ROLE_COLORS = ["#0b2a1c", "#2f7a52", "#7bd6a0"];
const WEEK_LABELS = ["S1", "S3", "S5", "S7", "S9", "S12"];

export function LaunchesChart({ values }: { values: number[] }) {
  if (values.length < 2)
    return (
      <p className="mt-6 text-sm text-muted">Aucune donnée pour le moment.</p>
    );
  const max = Math.max(...values);
  // Keep every point inside the 100 x 60 box (the old version drew low values off the bottom).
  const pts = values
    .map((v, i) => `${(i / (values.length - 1)) * 100},${56 - (v / max) * 50}`)
    .join(" ");

  return (
    <>
      <svg
        viewBox="0 0 100 60"
        preserveAspectRatio="none"
        className="mt-4 h-56 w-full"
      >
        <defs>
          <linearGradient id="launches-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2f7a52" stopOpacity=".3" />
            <stop offset="1" stopColor="#2f7a52" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[6, 18, 30, 42, 54].map((y) => (
          <line
            key={y}
            x1="0"
            x2="100"
            y1={y}
            y2={y}
            stroke="#0b2a1c"
            strokeOpacity=".08"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <polygon points={`0,60 ${pts} 100,60`} fill="url(#launches-fill)" />
        <polyline
          points={pts}
          fill="none"
          stroke="#2f7a52"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="mt-1 flex justify-between text-[11px] text-muted">
        {WEEK_LABELS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
    </>
  );
}

export function RoleDonut({ users }: { users: User[] }) {
  const CIRCUMFERENCE = 88; // 2 * pi * r, with r = 14
  const total = users.length || 1;
  const counts = ROLES.map((r) => users.filter((u) => u.role === r).length);
  const offsets = counts.map(
    (_, i) =>
      (counts.slice(0, i).reduce((a, b) => a + b, 0) / total) * CIRCUMFERENCE,
  );

  return (
    <div className="mt-4 flex items-center gap-5">
      <svg
        viewBox="0 0 36 36"
        className="h-28 w-28 -rotate-90"
        role="img"
        aria-label="Répartition des utilisateurs par rôle"
      >
        <circle
          cx="18"
          cy="18"
          r="14"
          fill="none"
          stroke="#0b2a1c"
          strokeOpacity=".1"
          strokeWidth="5"
        />
        {ROLES.map((r, i) => {
          const len = (counts[i] / total) * CIRCUMFERENCE;
          return (
            <circle
              key={r}
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke={ROLE_COLORS[i]}
              strokeWidth="5"
              strokeDasharray={`${len} ${CIRCUMFERENCE}`}
              strokeDashoffset={-offsets[i]}
            />
          );
        })}
      </svg>
      <div className="space-y-2 text-sm">
        {ROLES.map((r, i) => (
          <div key={r} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: ROLE_COLORS[i] }}
            />
            {r}
            <span className="text-muted">{counts[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
