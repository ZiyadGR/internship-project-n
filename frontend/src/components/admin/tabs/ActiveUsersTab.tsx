import type { AdminData } from "../useAdminData";
import Avatar from "../../ui/Avatar";
import DataTable, { Th } from "../../ui/DataTable";
import PageHeader from "../../ui/PageHeader";
import Pill, { roleStyle } from "../../ui/Pill";

export default function ActiveUsersTab({ data }: { data: AdminData }) {
  const active = data.users.filter((u) => u.active);

  return (
    <>
      <PageHeader
        title="Utilisateurs actifs"
        sub={`${active.length} utilisateurs actifs, avec les solutions attribuées par les administrateurs.`}
      />
      <DataTable
        head={
          <>
            <Th>Utilisateur</Th>
            <Th>Rôle</Th>
            <Th>Solutions attribuées</Th>
            <Th>Dernière activité</Th>
          </>
        }
      >
        {active.map((u) => (
          <tr key={u.id} className="transition-colors hover:bg-brand-50/70">
            <td className="px-4 py-3">
              <div className="flex items-center gap-3">
                <Avatar name={u.name} />
                <span className="font-medium">{u.name}</span>
              </div>
            </td>
            <td className="px-4 py-3">
              <Pill cls={roleStyle[u.role]}>{u.role}</Pill>
            </td>
            <td className="px-4 py-3">
              <div className="flex flex-wrap gap-1.5">
                {u.solutions.length ? (
                  u.solutions.map((id) => (
                    <Pill key={id}>
                      {data.solutions.find((s) => s.id === id)?.name}
                    </Pill>
                  ))
                ) : (
                  <span className="text-muted">Aucune</span>
                )}
              </div>
            </td>
            <td className="px-4 py-3 text-muted">{u.last}</td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}
