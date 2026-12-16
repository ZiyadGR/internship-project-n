import { ROLES } from "@/lib/data";
import type { Role } from "@/lib/types";
import type { AdminData } from "../useAdminData";
import SearchInput from "../SearchInput";
import Avatar from "../../ui/Avatar";
import DataTable, { Th } from "../../ui/DataTable";
import PageHeader from "../../ui/PageHeader";
import Pill, { pillGood, pillOff } from "../../ui/Pill";
import { btn, select } from "../../ui/styles";

type Props = { data: AdminData; q: string; onSearch: (q: string) => void };

export default function UsersTab({ data, q, onSearch }: Props) {
  const rows = data.users.filter((u) =>
    (u.name + u.email).toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title="Utilisateurs et rôles"
        sub="Modifiez le rôle de n'importe quel utilisateur. Les changements sont inscrits dans le journal d'audit."
      >
        <SearchInput value={q} onChange={onSearch} />
      </PageHeader>
      <DataTable
        head={
          <>
            <Th>Utilisateur</Th>
            <Th>Département / site</Th>
            <Th>Rôle</Th>
            <Th>Statut</Th>
            <Th />
          </>
        }
      >
        {rows.map((u) => (
          <tr key={u.id} className="transition-colors hover:bg-brand-50/70">
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                <Avatar name={u.name} />
                <div>
                  <div className="font-medium">{u.name}</div>
                  <div className="text-xs text-muted">{u.email}</div>
                </div>
              </div>
            </td>
            <td className="px-4 py-3 text-muted">{u.department}</td>
            <td className="px-4 py-3">
              <select
                value={u.role}
                onChange={(e) => data.setRole(u, e.target.value as Role)}
                className={select}
                aria-label={`Rôle de ${u.name}`}
              >
                {ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </td>
            <td className="px-4 py-3">
              <Pill cls={u.active ? pillGood : pillOff}>
                {u.active ? "Actif" : "Désactivé"}
              </Pill>
            </td>
            <td className="px-4 py-3 text-right">
              <button className={btn} onClick={() => data.toggleActive(u)}>
                {u.active ? "Désactiver" : "Activer"}
              </button>
            </td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}