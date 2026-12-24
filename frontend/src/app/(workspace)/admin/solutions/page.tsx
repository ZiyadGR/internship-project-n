"use client";
import { useLanguage } from "@/components/language";
import { useState } from "react";
import { Pencil, Plus, Trash2, ImagePlus} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  formatDate,
  sorted,
  matches,
  solutionSchema,
  type Solution,
  type Sort,
  type SolutionInput,
} from "@/lib/models";
import { validationText } from "@/lib/i18n";
import { api } from "@/lib/api";
import { useCollection, useRefresh } from "@/lib/queries";
import { useSession } from "@/components/session";
import {
  Actions,
  Empty,
  Feedback,
  Field,
  formError,
  Heading,
  Loading,
  Modal,
  SearchBox,
  SortSelect,
  usePagination,
} from "@/components/ui";
import { SolutionInitials } from "@/components/identity";
import { Confirm } from "@/components/confirm";

export default function Solutions() {
  const { t, locale } = useLanguage();
  const solutions = useCollection("solutions");
  const refresh = useRefresh();
  const [query, search] = useState("");
  const [order, sort] = useState<Sort>("az");
  const [editing, edit] = useState<Solution | "create" | null>(null);
  const [deleting, remove] = useState<Solution | null>(null);
  const filtered = (solutions.data ?? []).filter((s) =>
    matches(query, s.title, s.description, s.url),
  );
  const { rows, first, footer } = usePagination(
    sorted(filtered, order, (s) => s.title, locale),
  );
  return (
    <>
      <Heading
        title={t("solutions")}
        subtitle={t("solutionsSubtitle")}
        action={
          <button className="btn primary" onClick={() => edit("create")}>
            <Plus />
            {t("createSolution")}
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
          placeholder={t("searchSolutions")}
        />
        <SortSelect
          value={order}
          change={(v) => {
            sort(v);
            first();
          }}
        />
      </div>
      {!solutions.data || solutions.error ? (
        <Loading queries={[solutions]} />
      ) : !solutions.data.length ? (
        <Empty title={t("noSolutions")}>{t("createAssignable")}</Empty>
      ) : !rows.length ? (
        <Empty title={t("noMatchingSolutions")} clear={() => search("")} />
      ) : (
        <div className="panel table-wrap">
          <table aria-label={t("solutions")}>
            <thead>
              <tr>
                <th>{t("solution")}</th>
                <th>{t("description")}</th>
                <th>{t("added")}</th>
                <th>{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="person">
                      <SolutionInitials title={s.title} id={s.id} icon={s.icon_version}/>
                      <div data-private>
                        <strong>{s.title}</strong>
                        <small className="destination">{s.url}</small>
                      </div>
                    </div>
                  </td>
                  <td className="description" data-private>
                    <span>{s.description || "—"}</span>
                  </td>
                  <td data-label={t("added")}>
                    {formatDate(s.created_at, locale)}
                  </td>
                  <td>
                    <div className="flex gap-1">
                      <button
                        className="icon"
                        title={t("editSolution")}
                        aria-label={t("editSolution")}
                        onClick={() => edit(s)}
                      >
                        <Pencil />
                      </button>
                      <button
                        className="icon destructive"
                        title={t("deleteSolution")}
                        aria-label={t("deleteSolution")}
                        onClick={() => remove(s)}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {footer}
        </div>
      )}
      {editing && (
        <SolutionEditor
          solution={editing === "create" ? undefined : editing}
          close={() => edit(null)}
        />
      )}
      {deleting && (
        <Confirm
          title={t("confirmDeleteSolution")}
          action={t("deleteSolution")}
          success="solutionDeleted"
          description={t("deleteSolutionImpact", { solution: deleting.title })}
          close={() => remove(null)}
          run={async () => {
            await api.deleteSolution(deleting.id);
            await refresh("solutions", "assignments", "mine", "assigned");
          }}
        />
      )}
    </>
  );
}

function SolutionEditor({
  solution,
  close,
}: {
  solution?: Solution;
  close: () => void;
}) {
  const { t } = useLanguage();
  const { notify } = useSession();
  const refresh = useRefresh();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    // A legacy null description may stay untouched in a partial edit.
    resolver: zodResolver(
      solution?.description === null
        ? solutionSchema.extend({
            description: solutionSchema.shape.description.or(z.literal("")),
          })
        : solutionSchema,
    ),
    defaultValues: {
      title: solution?.title ?? "",
      url: solution?.url ?? "",
      description: solution?.description ?? "",
    },
  });
  const [picture, setPicture] = useState<File | null>(null);
  const [created, setCreated] = useState<Solution | null>(null);
  const label = solution ? t("editSolution") : t("createSolution");
   async function save(data: SolutionInput) {
    try {
      const current = created ?? solution;
      let id = current?.id;
      if (current) {
        const changed: Partial<SolutionInput> = {};
        for (const field of ["title", "url", "description"] as const) {
          if (data[field] !== (current[field] ?? ""))
            changed[field] = data[field];
        }
        if (Object.keys(changed).length)
          await api.update(current.id, changed);
        else if (!picture) {
          close();
          return;
        }
      } else {
        // Remembered, so a failed upload does not create it twice
        const added = await api.create(data);
        setCreated(added);
        id = added.id;
      }
      if (picture && id) await api.uploadIcon(id, picture);
      await refresh("solutions", "mine", "assigned");
      notify(solution ? "solutionSaved" : "solutionCreated");
      close();
    } catch (e) {
      void refresh("solutions", "mine");
      formError(e, setError);
    }
  }
  return (
    <Modal title={label} busy={isSubmitting} close={close}>
      <form noValidate onSubmit={handleSubmit(save)}>
        <div className="title-row">
          <Field
            label={t("title")}
            {...register("title")}
            error={errors.title?.message}
          />
          <label className="btn">
            <ImagePlus />
            {t("picture")}
            <input
              type="file"
              className="sr-only"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setPicture(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
        {picture && <p data-private>{picture.name}</p>}
        <Field
          label={t("url")}
          placeholder="https://"
          type="url"
          {...register("url")}
          error={errors.url?.message}
        />
        <div className="field">
          <label htmlFor="description">{t("description")}</label>
          <textarea
            className="control"
            rows={4}
            id="description"
            {...register("description")}
            aria-invalid={!!errors.description}
            aria-describedby="description-error"
          />
          <span className="error" id="description-error">
            {validationText(t, errors.description?.message)}
          </span>
        </div>
        <Feedback error={errors.root?.message} />
        <Actions
          cancel={close}
          busy={isSubmitting}
          disabled={!isDirty && !picture && !!solution}
          submit={solution ? t("save") : label}
        />
      </form>
    </Modal>
  );
}
