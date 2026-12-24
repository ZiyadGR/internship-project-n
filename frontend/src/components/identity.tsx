import { useLanguage } from "@/components/language";
import { roleName, formatDate, type User, type Role } from "@/lib/models";
import { iconUrl } from "@/lib/api";

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = Array.from(words[0] ?? "")[0] ?? "";
  const last = words.length > 1 ? Array.from(words.at(-1) ?? "")[0] : "";
  return (first + last).toUpperCase() || "–";
}

export function Avatar({ user }: { user: User }) {
  return (
    <span className="avatar" data-private>
      {initials(user.fullname)}
    </span>
  );
}
export function Person({ user }: { user: User }) {
  return (
    <div className="person" data-private>
      <Avatar user={user} />
      <div>
        <strong>{user.fullname}</strong>
        <small>{user.email}</small>
      </div>
    </div>
  );
}
export function RoleLabel({ role }: { role: Role }) {
  const { t } = useLanguage();
  return (
    <span className={role === "super_admin" ? "role admin-role" : "role"}>
      {roleName(role, t)}
    </span>
  );
}
export function Details({ user }: { user: User }) {
  const { t, locale } = useLanguage();
  return (
    <dl className="details" data-private>
      <div>
        <dt>{t("fullName")}</dt>
        <dd>{user.fullname}</dd>
      </div>
      <div>
        <dt>{t("email")}</dt>
        <dd>{user.email}</dd>
      </div>
      <div>
        <dt>{t("department")}</dt>
        <dd>{user.department}</dd>
      </div>
      <div>
        <dt>{t("nickname")}</dt>
        <dd>@{user.nickname}</dd>
      </div>
      <div>
        <dt>{t("role")}</dt>
        <dd>
          <RoleLabel role={user.role} />
        </dd>
      </div>
      <div>
        <dt>{t("created")}</dt>
        <dd>{formatDate(user.created_at, locale)}</dd>
      </div>
    </dl>
  );
}

export function SolutionInitials({title, id, icon}: {
  title: string;
  id?: string;
  icon?: string | null;
}) {
  return (
    <span className="solution-initials" aria-hidden="true" data-private>
      {id && icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={iconUrl(id, icon)} alt="" data-private />
      ) : (
        initials(title)
      )}
    </span>
  );
}
