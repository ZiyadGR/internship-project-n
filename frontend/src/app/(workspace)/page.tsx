"use client";
import { useLanguage } from "@/components/language";
import { useState } from "react";
import { ArrowUpRight, Info, LayoutGrid, List } from "lucide-react";
import {
  formatDate,
  matches,
  sorted,
  validDestination,
  type Solution,
  type Sort,
  type SolutionStats
} from "@/lib/models";
import { useCollection, useRefresh } from "@/lib/queries";
import { api } from "@/lib/api";
import { track } from "@/lib/replay";
import { SolutionInitials } from "@/components/identity";
import { useUser } from "@/components/session";
import { Empty, Loading, Modal, SearchBox, SortSelect } from "@/components/ui";
import { useQuery } from "@tanstack/react-query";

function Launch({ solution }: { solution: Solution }) {
  const { t } = useLanguage();
  const refresh = useRefresh();
  if (!validDestination(solution.url))
    return <span className="error">{t("invalidDestination")}</span>;
  return (
    <button
      className="launch"
      onClick={() => {
        window.open(solution.url, "_blank", "noopener,noreferrer");
        track("solution_opened");
        void api
          .launch(solution.id)
          .catch(() => {})
          .finally(() => refresh("mine", "stats"));
      }}
    >
      {t("launch")}
      <ArrowUpRight />
    </button>
  );
}

function Stats({ value }: { value?: SolutionStats }) {
  const { t, locale } = useLanguage();
  if (!value) return null;
  return (
    <ul className="tool-stats">
      <li>{t("statOpens")}: <strong>{value.opens}</strong></li>
      <li>{t("statUsers")}: <strong>{value.unique_users}</strong></li>
      <li>{t("statAssigned")}: <strong>{value.assigned}</strong></li>
      <li>
        {t("statLast")}:{" "}
        <strong>
          {value.last_opened
            ? formatDate(value.last_opened, locale)
            : t("statNever")}
        </strong>
      </li>
    </ul>
  );
}

export default function Catalog() {
  const { t, locale } = useLanguage();
  const user = useUser();
  const mine = useCollection("mine");
  const stats = useQuery({
    queryKey: ["private", "stats"],
    queryFn: ({ signal }) => api.stats(signal),
    enabled: user.role === "super_admin",
  });
  const [query, search] = useState("");
  const [order, sort] = useState<Sort>("used");
  const [list, setList] = useState(false);
  const [selected, show] = useState<string | null>(null);
  const selection = mine.data?.find((s) => s.id === selected);
  const found = (mine.data ?? []).filter((s) =>
    matches(query, s.title, s.description),
  );
  // "used" keeps the order sent by the backend
  const results =
    order === "used" ? found : sorted(found, order, (s) => s.title, locale);
  return (
    <>
      <section className="welcome">
        <div>
          <h1 data-private>
            {t("welcomeBack", { name: user.fullname.trim().split(/\s+/)[0] })}
          </h1>
          <p>{t("catalogSubtitle")}</p>
        </div>
      </section>
      <div className="toolbar catalog-tools">
        <h2>
          {t("mySolutions")}{" "}
          {mine.data && <span className="count">{results.length}</span>}
        </h2>
        <SearchBox
          value={query}
          change={search}
          placeholder={t("searchSolutions")}
        />
        <SortSelect value={order} change={sort} usage />
        <div className="view" role="group" aria-label={t("view")}>
          <button
            className="icon"
            aria-label={t("gridView")}
            title={t("gridView")}
            aria-pressed={!list}
            onClick={() => setList(false)}
          >
            <LayoutGrid />
          </button>
          <button
            className="icon"
            aria-label={t("listView")}
            title={t("listView")}
            aria-pressed={list}
            onClick={() => setList(true)}
          >
            <List />
          </button>
        </div>
      </div>
      {!mine.data || mine.error ? (
        <Loading queries={[mine]} />
      ) : !mine.data.length ? (
        <Empty
          title={
            user.role === "super_admin"
              ? t("noSolutions")
              : t("noAssignedSolutions")
          }
        >
          {user.role === "super_admin"
            ? t("createFromSolutions")
            : t("askAdmin")}
        </Empty>
      ) : !results.length ? (
        <Empty title={t("noMatchingSolutions")} clear={() => search("")}>
          {t("tryDifferentSolution")}
        </Empty>
      ) : (
        <div className={list ? "catalog list-view" : "catalog"}>
          {results.map((solution) => (
            <article className="panel tool" key={solution.id}>
              <SolutionInitials title={solution.title} id={solution.id} icon={solution.icon_version}/>
              <div className="tool-copy">
                <h3 data-private>{solution.title}</h3>
                <p data-private>{solution.description || t("noDescription")}</p>
                  <Stats
                    value={stats.data?.find((s) => s.solution_id === solution.id)}
                  />
              </div>
              <button
                className="icon info"
                title={t("viewDetails")}
                aria-label={t("viewDetails")}
                onClick={() => show(solution.id)}
              >
                <Info />
              </button>
              <Launch solution={solution} />
            </article>
          ))}
        </div>
      )}
      {selection && (
        <Modal drawer title={t("solutionDetails")} close={() => show(null)}>
          <div className="tool-detail">
            <SolutionInitials title={selection.title} id={selection.id} icon={selection.icon_version}/>
            <h2 data-private>{selection.title}</h2>
            <p data-private>{selection.description || t("noDescription")}</p>
            <dl className="details" data-private>
              <div>
                <dt>{t("destination")}</dt>
                <dd>{selection.url}</dd>
              </div>
              <div>
                <dt>{t("added")}</dt>
                <dd>{formatDate(selection.created_at, locale)}</dd>
              </div>
            </dl>
            <Launch solution={selection} />
          </div>
        </Modal>
      )}
    </>
  );
}
