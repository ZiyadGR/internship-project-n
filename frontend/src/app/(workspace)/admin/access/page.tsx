"use client";
import { useLanguage } from "@/components/language";
import { useState } from "react";
import { Check, Plus, UserMinus } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import {
  formatDate,
  matches,
  type User,
  type Solution,
  type Assignment,
} from "@/lib/models";
import { api } from "@/lib/api";
import { track } from "@/lib/replay";
import { useCollection, useRefresh } from "@/lib/queries";
import { useSession } from "@/components/session";
import {
  Actions,
  Empty,
  Feedback,
  Heading,
  Loading,
  Modal,
  SearchBox,
  usePagination,
} from "@/components/ui";
import { Person, SolutionInitials } from "@/components/identity";
import { UserDrawer } from "@/components/user-drawer";
import { Confirm } from "@/components/confirm";

type Row = { assignment: Assignment; user?: User; solution?: Solution };
export default function Access() {
  const { t, locale } = useLanguage();
  const users = useCollection("users"),
    catalog = useCollection("solutions"),
    grants = useCollection("assignments");
  const refresh = useRefresh();
  const [query, search] = useState("");
  const [inspect, open] = useState<string | null>(null);
  const [grant, setGrant] = useState(false);
  const [revoking, revoke] = useState<Row | null>(null);
  const byUser = new Map(users.data?.map((u) => [u.id, u]));
  const bySolution = new Map(catalog.data?.map((s) => [s.id, s]));
  const data = (grants.data ?? [])
    .map((a) => ({
      assignment: a,
      user: byUser.get(a.user_id),
      solution: bySolution.get(a.solution_id),
    }))
    .filter(
      ({ user, solution }) =>
        !query ||
        matches(
          query,
          user?.fullname,
          user?.email,
          user?.nickname,
          solution?.title,
        ),
    )
    .sort(
      (a, b) =>
        Date.parse(b.assignment.granted_at) -
        Date.parse(a.assignment.granted_at),
    );
  const { rows, first, footer } = usePagination(data);
  const queries = [users, catalog, grants];
  return (
    <>
      <Heading
        title={t("access")}
        subtitle={t("accessSubtitle")}
        action={
          <button
            className="btn primary"
            onClick={() => setGrant(true)}
            disabled={queries.some((q) => !q.data || !!q.error)}
          >
            <Plus />
            {t("grantAccess")}
          </button>
        }
      />
      <div className="toolbar">
        <SearchBox
          value={query}
          change={(v) => {
            search(v);
            first();
          }}
          placeholder={t("searchAccess")}
        />
      </div>
      {!users.data ||
      !catalog.data ||
      !grants.data ||
      queries.some((q) => q.error) ? (
        <Loading queries={queries} />
      ) : (
        <>
          {!grants.data.length ? (
            <Empty title={t("noAssignments")}>{t("grantFirstAccess")}</Empty>
          ) : !rows.length ? (
            <Empty
              title={t("noMatchingAssignments")}
              clear={() => search("")}
            />
          ) : (
            <div className="panel table-wrap">
              <table aria-label={t("accessTable")}>
                <thead>
                  <tr>
                    <th>{t("user")}</th>
                    <th>{t("solution")}</th>
                    <th>{t("grantedAt")}</th>
                    <th>{t("action")}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.assignment.id}>
                      <td>
                        {row.user ? (
                          <button
                            className="person-button"
                            title={t("userAssignments")}
                            onClick={() => open(row.assignment.user_id)}
                          >
                            <Person user={row.user} />
                          </button>
                        ) : (
                          t("unavailableUser")
                        )}
                      </td>
                      <td>
                        <div className="person">
                          {row.solution && (
                            <SolutionInitials title={row.solution.title} />
                          )}
                          <strong data-private>
                            {row.solution?.title ?? t("unavailableSolution")}
                          </strong>
                        </div>
                      </td>
                      <td data-label={t("grantedAt")}>
                        {formatDate(row.assignment.granted_at, locale)}
                      </td>
                      <td>
                        <button
                          className="btn subtle destructive"
                          onClick={() => revoke(row)}
                        >
                          <UserMinus />
                          {t("revoke")}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {footer}
            </div>
          )}
          {grant && (
            <Grant
              users={users.data}
              solutions={catalog.data}
              grants={grants.data}
              close={() => setGrant(false)}
            />
          )}
          {inspect && <UserDrawer id={inspect} close={() => open(null)} />}
          {revoking && (
            <Confirm
              title={t("confirmRevoke")}
              action={t("revokeAccess")}
              success="accessRevoked"
              close={() => revoke(null)}
              description={
                t("revokePrompt", {
                  user: revoking.user?.fullname ?? t("thisUser"),
                  solution: revoking.solution?.title ?? t("thisSolution"),
                }) +
                (revoking.user?.role === "super_admin"
                  ? " " + t("adminKeepsAccess")
                  : "")
              }
              run={async () => {
                const { user_id, solution_id } = revoking.assignment;
                await api.revoke(user_id, solution_id);
                track("access_revoked");
                await refresh("assignments", "assigned", "mine");
              }}
            />
          )}
        </>
      )}
    </>
  );
}

function Grant({
  users,
  solutions,
  grants,
  close,
}: {
  users: User[];
  solutions: Solution[];
  grants: Assignment[];
  close: () => void;
}) {
  const { t } = useLanguage();
  const refresh = useRefresh();
  const { notify } = useSession();
  const [user, chooseUser] = useState(""),
    [picked, setPicked] = useState<string[]>([]);
  const granted = new Set(
    grants.filter((a) => a.user_id === user).map((a) => a.solution_id),
  );
  // Drop anything this user already has, so a retry only sends what is missing
  const selected = picked.filter(
    (id) => !granted.has(id) && solutions.some((s) => s.id === id),
  );
  const mutation = useMutation({
    mutationFn: async () => {
      // One request per solution, so each grant is written to the audit log
      for (const id of selected) {
        await api.grant(user, id);
        track("access_granted");
      }
    },
    // Also runs after an error, because some grants may already be saved
    onSettled: () => refresh("assignments", "assigned", "mine"),
    onSuccess: () => {
      notify("accessGranted");
      close();
    },
  });
  const disabled = !users.some((u) => u.id === user) || !selected.length;
  return (
    <Modal title={t("grantAccess")} close={close} busy={mutation.isPending}>
      {!solutions.length ? (
        <p>{t("needSolution")}</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!disabled && !mutation.isPending) mutation.mutate();
          }}
        >
          <Picker
            label={t("user")}
            placeholder={t("searchUsers")}
            entries={users.map((u) => ({
              id: u.id,
              label: u.fullname,
              detail: u.email,
            }))}
            selected={user}
            choose={chooseUser}
          />
          <SolutionChoices
            solutions={solutions}
            granted={granted}
            selected={selected}
            change={setPicked}
            disabled={mutation.isPending}
          />
          <Feedback error={mutation.error} />
          <Actions
            busy={mutation.isPending}
            disabled={disabled}
            submit={
              selected.length
                ? t("grantSelected", { count: selected.length })
                : t("grantAccess")
            }
            cancel={close}
          />
        </form>
      )}
    </Modal>
  );
}

function SolutionChoices({
  solutions,
  granted,
  selected,
  change,
  disabled,
}: {
  solutions: Solution[];
  granted: Set<string>;
  selected: string[];
  change: (ids: string[]) => void;
  disabled: boolean;
}) {
  const { t } = useLanguage();
  const [query, search] = useState("");
  const shown = solutions.filter((s) => matches(query, s.title, s.url));
  const available = shown.filter((s) => !granted.has(s.id)).map((s) => s.id);
  return (
    <fieldset className="picker" disabled={disabled}>
      <legend>{t("solutions")}</legend>
      <SearchBox
        value={query}
        change={search}
        placeholder={t("searchSolutions")}
      />
      <div className="choice-bar">
        <span role="status">
          {t("selectedCount", { count: selected.length })}
        </span>
        <button
          type="button"
          className="text-btn"
          disabled={!available.length}
          onClick={() => change([...new Set([...selected, ...available])])}
        >
          {t("selectAll")}
        </button>
        <button
          type="button"
          className="text-btn"
          disabled={!selected.length}
          onClick={() => change([])}
        >
          {t("clearSelection")}
        </button>
      </div>
      <div className="choice-grid" data-private>
        {shown.map((s) => {
          const has = granted.has(s.id);
          return (
            <label key={s.id} className="choice">
              <input
                type="checkbox"
                checked={has || selected.includes(s.id)}
                disabled={has}
                onChange={(e) =>
                  change(
                    e.target.checked
                      ? [...selected, s.id]
                      : selected.filter((id) => id !== s.id),
                  )
                }
              />
              <SolutionInitials title={s.title} />
              <span>
                <strong>{s.title}</strong>
                <small>{has ? t("alreadyHasAccess") : s.url}</small>
              </span>
            </label>
          );
        })}
        {!shown.length && <p>{t("noMatches")}</p>}
      </div>
    </fieldset>
  );
}

function Picker({
  label,
  placeholder,
  entries,
  selected,
  choose,
}: {
  label: string;
  placeholder: string;
  entries: { id: string; label: string; detail: string }[];
  selected: string;
  choose: (id: string) => void;
}) {
  const { t } = useLanguage();
  const [query, search] = useState("");
  const options = entries.filter((e) => matches(query, e.label, e.detail));
  const current = entries.find((e) => e.id === selected);
  return (
    <fieldset className="picker">
      <legend>{label}</legend>
      {current ? (
        <div className="picked" data-private>
          <Check />
          <div>
            <strong>{current.label}</strong>
            <small>{current.detail}</small>
          </div>
          <button
            className="text-btn"
            type="button"
            onClick={() => {
              choose("");
              search("");
            }}
          >
            {t("change")}
          </button>
        </div>
      ) : (
        <>
          <SearchBox value={query} change={search} placeholder={placeholder} />
          <div className="options" data-private>
            {options.length ? (
              options.map((e) => (
                <button key={e.id} type="button" onClick={() => choose(e.id)}>
                  <strong>{e.label}</strong>
                  <small>{e.detail}</small>
                </button>
              ))
            ) : (
              <p>{t("noMatches")}</p>
            )}
          </div>
        </>
      )}
    </fieldset>
  );
}
