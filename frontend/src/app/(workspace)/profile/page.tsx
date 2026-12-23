"use client";
import { useLanguage } from "@/components/language";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { profileSchema, type ProfileInput } from "@/lib/models";
import { api } from "@/lib/api";
import { useRefresh } from "@/lib/queries";
import { Avatar, Details } from "@/components/identity";
import {
  Actions,
  Field,
  Feedback,
  formError,
  Heading,
  Modal,
} from "@/components/ui";
import { useSession, useUser } from "@/components/session";
export default function Profile() {
  const { t } = useLanguage();
  const user = useUser();
  const [edit, setEdit] = useState(false);
  return (
    <>
      <Heading title={t("myProfile")} subtitle={t("profileSubtitle")} />
      <section className="panel profile-panel">
        <div className="profile-summary">
          <Avatar user={user} />
          <div data-private>
            <h2>{user.fullname}</h2>
            <p>{user.department}</p>
          </div>
          <button className="btn ml-auto" onClick={() => setEdit(true)}>
            <Pencil />
            {t("editProfile")}
          </button>
        </div>
        <Details user={user} />
      </section>
      {edit && <EditProfile close={() => setEdit(false)} />}
    </>
  );
}
function EditProfile({ close }: { close: () => void }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const refresh = useRefresh();
  const user = useUser();
  const { notify } = useSession();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullname: user.fullname,
      department: user.department,
      nickname: user.nickname,
    },
  });
  return (
    <Modal title={t("editProfile")} busy={isSubmitting} close={close}>
      <form
        onSubmit={handleSubmit(async (values) => {
          const changes: Partial<ProfileInput> = {};
          for (const field of ["fullname", "department", "nickname"] as const) {
            if (values[field] !== user[field]) changes[field] = values[field];
          }
          if (Object.keys(changes).length === 0) {
            close();
            return;
          }
          try {
            const profile = await api.profile(changes);

            if (
              client.getQueryData<{ id: string }>(["session"])?.id !==
              profile.id
            )
              return;
            client.setQueryData(["session"], profile);
            void refresh("users", "user");
            notify("profileSaved");
            close();
          } catch (e) {
            formError(e, setError);
          }
        })}
      >
        <Field
          label={t("fullName")}
          {...register("fullname")}
          error={errors.fullname?.message}
        />
        <Field
          label={t("department")}
          {...register("department")}
          error={errors.department?.message}
        />
        <Field
          label={t("nickname")}
          {...register("nickname")}
          error={errors.nickname?.message}
        />
        <Feedback error={errors.root?.message} />
        <Actions
          busy={isSubmitting}
          disabled={!isDirty}
          submit={t("save")}
          cancel={close}
        />
      </form>
    </Modal>
  );
}
