"use client";
import { useLanguage } from "@/components/language";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import {
  AlertCircle,
  ArrowDownUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useId, useState, type ReactNode, type ComponentProps } from "react";
import { validationText } from "@/lib/i18n";
import { ApiError, errorKey } from "@/lib/api";
import type { Sort } from "@/lib/models";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

export function Brand() {
  return (
    <div className="brand">
      <Image
        src="/icon.svg"
        alt="OCP Group"
        width={32}
        height={40}
        unoptimized
      />
      <span>Model Marketplace</span>
    </div>
  );
}
export function Theme() {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      className="icon theme"
      onClick={() => {
        const root = document.documentElement;
        const next = root.dataset.theme === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        try {
          localStorage.setItem("theme", next);
        } catch {}
      }}
      aria-label={t("theme")}
      title={t("theme")}
    >
      <Moon />
      <Sun />
    </button>
  );
}
export function Heading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
export function Modal({
  title,
  children,
  close,
  drawer = false,
  busy = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  drawer?: boolean;
  busy?: boolean;
}) {
  const { t } = useLanguage();
  const [origin] = useState(() =>
    typeof document !== "undefined" ? document.activeElement : null,
  );
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content
          aria-describedby={undefined}
          className={drawer ? "modal drawer" : "modal"}
          onCloseAutoFocus={(e) => {
            if (origin instanceof HTMLElement && origin.isConnected) {
              e.preventDefault();
              origin.focus();
            }
          }}
        >
          <div className="modal-header">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close
              className="icon"
              disabled={busy}
              aria-label={t("close")}
            >
              <X />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Actions({
  cancel,
  busy,
  submit,
  disabled,
  danger = false,
}: {
  cancel?: () => void;
  busy: boolean;
  submit: string;
  disabled?: boolean;
  danger?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <div className="actions">
      {cancel && (
        <button type="button" className="btn" disabled={busy} onClick={cancel}>
          {t("cancel")}
        </button>
      )}
      <button
        type="submit"
        className={danger ? "btn danger" : "btn primary"}
        disabled={busy || disabled}
      >
        {busy && <LoaderCircle className="animate-spin" />}
        {submit}
      </button>
    </div>
  );
}
export function Feedback({ error }: { error: unknown }) {
  const { t } = useLanguage();
  if (!error) return null;
  return (
    <p className="error" role="alert" data-private>
      {typeof error === "string"
        ? validationText(t, error)
        : t(errorKey(error))}
    </p>
  );
}
export function formError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
) {
  if (error instanceof ApiError)
    for (const name of Object.keys(error.fields))
      setError(name as Path<T>, { message: "invalidField" });
  setError("root", { message: errorKey(error) });
}
export function Field({
  label,
  error,
  type = "text",
  ...props
}: ComponentProps<"input"> & { label: string; error?: string }) {
  const { t } = useLanguage();
  const id = useId();
  const [show, toggle] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="relative">
        <input
          {...props}
          id={id}
          type={show ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error ? id + "-error" : undefined}
          className={type === "password" ? "control password" : "control"}
        />
        {type === "password" && (
          <button
            className="icon reveal"
            type="button"
            aria-label={show ? t("hidePassword") : t("showPassword")}
            aria-pressed={show}
            onClick={() => toggle(!show)}
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
      {error && (
        <span className="error" id={id + "-error"}>
          {validationText(t, error)}
        </span>
      )}
    </div>
  );
}
export function SearchBox({
  value,
  change,
  placeholder,
}: {
  value: string;
  change: (v: string) => void;
  placeholder: string;
}) {
  const { t } = useLanguage();
  return (
    <div className="search">
      <Search />
      <input
        className="control"
        value={value}
        onChange={(e) => change(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value && (
        <button
          className="icon"
          aria-label={t("clearSearch")}
          onClick={() => change("")}
        >
          <X />
        </button>
      )}
    </div>
  );
}
export function Select({
  label,
  children,
  sort = false,
  ...props
}: ComponentProps<"select"> & { label: string; sort?: boolean }) {
  return (
    <div className={sort ? "select sort" : "select"}>
      {sort && <ArrowDownUp />}
      <select className="control" aria-label={label} {...props}>
        {children}
      </select>
      <ChevronDown />
    </div>
  );
}
export function SortSelect({
  value,
  change,
  usage = false,
}: {
  value: Sort;
  change: (v: Sort) => void;
  usage?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <Select
      label={t("sortBy")}
      sort
      value={value}
      onChange={(e) => change(e.target.value as Sort)}
    >
      {usage && <option value="used">{t("sortUsed")}</option>}
      <option value="az">{t("sortAZ")}</option>
      <option value="za">{t("sortZA")}</option>
      <option value="newest">{t("sortNewest")}</option>
      <option value="oldest">{t("sortOldest")}</option>
    </Select>
  );
}
export function Empty({
  title,
  children,
  clear,
}: {
  title: string;
  children?: ReactNode;
  clear?: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="empty panel">
      <Search />
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {clear && (
        <button className="btn" onClick={clear}>
          {t("clearFilters")}
        </button>
      )}
    </div>
  );
}
export function Skeleton() {
  const { t } = useLanguage();
  return (
    <div className="skeleton" role="status" aria-label={t("loading")}>
      <div />
      <div />
      <div />
    </div>
  );
}
type QueryState = {
  error: unknown;
  refetch: () => unknown;
  isPending: boolean;
};
export function Failure({ query }: { query: QueryState }) {
  const { t } = useLanguage();
  return (
    <div className="empty panel" role="alert">
      <AlertCircle />
      <h2>{t("loadFailed")}</h2>
      <p data-private>{t(errorKey(query.error))}</p>
      <button className="btn" onClick={() => query.refetch()}>
        {t("retry")}
      </button>
    </div>
  );
}
export function Loading({ queries }: { queries: QueryState[] }) {
  const failed = queries.find((q) => q.error);
  return failed ? <Failure query={failed} /> : <Skeleton />;
}
export function usePagination<T>(items: T[], size = 10) {
  const { t } = useLanguage();
  const [current, set] = useState(1);
  const pages = Math.ceil(items.length / size);
  const page = Math.max(1, Math.min(current, pages));
  const start = (page - 1) * size;
  return {
    rows: items.slice(start, start + size),
    first: () => set(1),
    footer:
      pages > 1 ? (
        <div className="pagination">
          <span>
            {t("pageRange", {
              start: start + 1,
              end: Math.min(start + size, items.length),
              total: items.length,
            })}
          </span>
          <button
            className="icon"
            disabled={page === 1}
            aria-label={t("previousPage")}
            onClick={() => set(page - 1)}
          >
            <ChevronLeft />
          </button>
          {page} / {pages}
          <button
            className="icon"
            disabled={page === pages}
            aria-label={t("nextPage")}
            onClick={() => set(page + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      ) : null,
  };
}
