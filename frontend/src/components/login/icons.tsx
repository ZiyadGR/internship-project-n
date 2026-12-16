"use client";

import type { ReactNode } from "react";

export type Glyph =
  | "help"
  | "shield"
  | "building"
  | "mail"
  | "lock"
  | "eye"
  | "eyeOff"
  | "arrow"
  | "user"
  | "close";

const glyphs: Record<Glyph, ReactNode> = {
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-2.9 2.3-2.9 4m0 3h.01" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  building: (
    <>
      <rect x="4" y="3" width="12" height="18" rx="2" />
      <path d="M16 9h2a2 2 0 0 1 2 2v10H4m5-14h2m-2 4h2m-2 4h2m-2 6v-2h2v2" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  eyeOff: (
    <>
      <path d="m3 3 18 18M10.5 6.1 12 6c6.4 0 10 6 10 6a16 16 0 0 1-3 3.2m-2.3 1.5A11 11 0 0 1 12 18c-6.4 0-10-6-10-6a17 17 0 0 1 4.4-4.3" />
    </>
  ),
  arrow: <path d="M4 12h15m-5-5 5 5-5 5" />,
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
};

export function Icon({ name, size = 18 }: { name: Glyph; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {glyphs[name]}
    </svg>
  );
}
