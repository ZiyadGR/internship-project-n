import type { ReactNode } from "react";
import { card } from "./styles";

export function Th({ children }: { children?: ReactNode }) {
  return (
    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted">
      {children}
    </th>
  );
}

/** A card with a scrollable table inside. `head` holds the <Th> cells. */
export default function DataTable({
  head,
  children,
}: {
  head: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`${card} overflow-x-auto`}>
      <table className="w-full text-sm">
        <thead className="border-b border-line bg-brand-50/70">
          <tr>{head}</tr>
        </thead>
        <tbody className="divide-y divide-line/70">{children}</tbody>
      </table>
    </div>
  );
}
