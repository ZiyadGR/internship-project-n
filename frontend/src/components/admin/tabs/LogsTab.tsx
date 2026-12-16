import type { Log } from "@/lib/types";
import { download, toCSV } from "@/lib/utils";
import SearchInput from "../SearchInput";
import DataTable, { Th } from "../../ui/DataTable";
import PageHeader from "../../ui/PageHeader";
import Pill, { pillBad, pillGood } from "../../ui/Pill";
import { btn } from "../../ui/styles";

const COPY = {
  admin: {
    file: "admin-logs",
    title: "Journal d'audit admin",
    sub: "Chaque modification privilégiée effectuée par les administrateurs.",
  },
  user: {
    file: "user-logs",
    title: "Journal d'activité utilisateurs",
    sub: "Connexions et lancements de solutions par les utilisateurs. Exportez pour la conformité ou l'analyse.",
  },
};

const isWarning = (action: string) =>
  /échec|retrait|désactivation/.test(action);

type Props = {
  kind: keyof typeof COPY;
  rows: Log[];
  q: string;
  onSearch: (q: string) => void;
};

export default function LogsTab({ kind, rows, q, onSearch }: Props) {
  const { file, title, sub } = COPY[kind];
  const shown = rows.filter((r) =>
    Object.values(r).join(" ").toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <>
      <PageHeader title={title} sub={sub}>
        <SearchInput value={q} onChange={onSearch} />
        <button
          className={btn}
          onClick={() => download(`${file}.csv`, "text/csv", toCSV(shown))}
        >
          Exporter en CSV
        </button>
        <button
          className={btn}
          onClick={() =>
            download(
              `${file}.json`,
              "application/json",
              JSON.stringify(shown, null, 2),
            )
          }
        >
          Exporter en JSON
        </button>
        <button
          className={btn}
          onClick={() =>
            download(
              `${file}.ndjson`,
              "application/x-ndjson",
              shown.map((r) => JSON.stringify(r)).join("\n"),
            )
          }
        >
          Exporter en NDJSON
        </button>
      </PageHeader>
      <DataTable
        head={
          <>
            <Th>Horodatage</Th>
            <Th>Auteur</Th>
            <Th>Action</Th>
            <Th>Cible</Th>
            <Th>IP</Th>
          </>
        }
      >
        {shown.map((r) => (
          <tr key={r.id} className="transition-colors hover:bg-brand-50/70">
            <td className="px-4 py-3 text-xs tabular-nums text-muted">
              {r.ts}
            </td>
            <td className="px-4 py-3 font-medium">{r.actor}</td>
            <td className="px-4 py-3">
              <Pill cls={isWarning(r.action) ? pillBad : pillGood}>
                {r.action}
              </Pill>
            </td>
            <td className="px-4 py-3 text-muted">{r.target}</td>
            <td className="px-4 py-3 text-xs tabular-nums text-muted">
              {r.ip}
            </td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}
