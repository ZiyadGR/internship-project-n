"use client";
import { useLanguage } from "@/components/language";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { formatDate, sorted, matches, type Sort } from "@/lib/models";
import { useCollection } from "@/lib/queries";
import {
  Heading,
  Loading,
  SearchBox,
  SortSelect,
  Select,
  usePagination,
  Empty,
} from "@/components/ui";
import { Person, RoleLabel } from "@/components/identity";
import { UserDrawer } from "@/components/user-drawer";

export default function Users() {
  const { t, locale } = useLanguage();
  const users = useCollection("users");
  const [query, search] = useState(""),
    [role, setRole] = useState(""),
    [department, setDept] = useState("");
  const [order, sort] = useState<Sort>("newest");
  const [id, open] = useState<string | null>(null);
  const list = users.data ?? [];
  const departments = [...new Set(list.map((u) => u.department))].sort((a, b) =>
    a.localeCompare(b, locale),
  );
  const filtered = list.filter(
    (u) =>
      (!role || u.role === role) &&
      (!department || u.department === department) &&
      matches(query, u.fullname, u.email, u.nickname),
  );
  const { rows, first, footer } = usePagination(
    sorted(filtered, order, (u) => u.fullname, locale),
  );
  return (
    <>
      <Heading title={t("users")} subtitle={t("usersSubtitle")} />
      <div className="toolbar">
        <SearchBox
          value={query}
          change={(v) => {
            search(v);
            first();
          }}
          placeholder={t("searchUsers")}
        />
        <Select
          label={t("department")}
          value={department}
          onChange={(e) => {
            setDept(e.target.value);
            first();
          }}
        >
          <option value="">{t("allDepartments")}</option>
          {departments.map((dept) => (
            <option key={dept}>{dept}</option>
          ))}
        </Select>
        <Select
          label={t("role")}
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            first();
          }}
        >
          <option value="">{t("allRoles")}</option>
          <option value="Default">{t("employee")}</option>
          <option value="super_admin">{t("superAdmin")}</option>
        </Select>
        <SortSelect
          value={order}
          change={(v) => {
            sort(v);
            first();
          }}
        />
      </div>
      {!users.data || users.error ? (
        <Loading queries={[users]} />
      ) : !rows.length ? (
        <Empty
          title={t("noMatchingUsers")}
          clear={() => {
            search("");
            setRole("");
            setDept("");
            first();
          }}
        >
          {t("tryAnotherUser")}
        </Empty>
      ) : (
        <div className="panel table-wrap">
          <table aria-label={t("users")}>
            <thead>
              <tr>
                <th>{t("user")}</th>
                <th>{t("department")}</th>
                <th>{t("role")}</th>
                <th>{t("joined")}</th>
                <th>
                  <span className="sr-only">{t("details")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td>
                    <button
                      className="person-button"
                      onClick={() => open(u.id)}
                    >
                      <Person user={u} />
                    </button>
                  </td>
                  <td data-label={t("department")} data-private>
                    {u.department}
                  </td>
                  <td data-label={t("role")}>
                    <RoleLabel role={u.role} />
                  </td>
                  <td data-label={t("joined")}>
                    {formatDate(u.created_at, locale)}
                  </td>
                  <td>
                    <button
                      className="icon"
                      onClick={() => open(u.id)}
                      aria-label={t("userDetails")}
                    >
                      <ChevronRight />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {footer}
        </div>
      )}
      {id && <UserDrawer id={id} close={() => open(null)} manage />}
    </>
  );
}
