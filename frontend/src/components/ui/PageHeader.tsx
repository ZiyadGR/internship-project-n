import type { ReactNode } from "react";
import { eyebrow } from "./styles";

export default function PageHeader({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className={`mb-2 ${eyebrow}`}>Administration · {title}</div>
        <h1>{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">{sub}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
