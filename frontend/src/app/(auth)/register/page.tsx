"use client";
import { useLanguage } from "@/components/language";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@/lib/models";
import { api } from "@/lib/api";
import { Actions, Field, Feedback, formError } from "@/components/ui";
import { useSession } from "@/components/session";
export default function RegisterPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const { notify } = useSession();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) });
  return (
    <>
      <h1>{t("registerTitle")}</h1>
      <p>{t("registerSubtitle")}</p>
      <form
        noValidate
        onSubmit={handleSubmit(
          async ({ fullname, email, department, password }) => {
            try {
              await api.signup({ fullname, email, department, password });
              notify("signupSuccess");
              router.replace("/login");
            } catch (e) {
              formError(e, setError);
            }
          },
        )}
      >
        <Field
          label={t("fullName")}
          autoComplete="name"
          {...register("fullname")}
          error={errors.fullname?.message}
        />
        <Field
          label={t("email")}
          type="email"
          autoComplete="email"
          {...register("email")}
          error={errors.email?.message}
        />
        <Field
          label={t("department")}
          autoComplete="organization"
          {...register("department")}
          error={errors.department?.message}
        />
        <Field
          label={t("password")}
          placeholder={t("passwordHint")}
          type="password"
          autoComplete="new-password"
          {...register("password")}
          error={errors.password?.message}
        />
        <Field
          label={t("confirmPassword")}
          type="password"
          autoComplete="new-password"
          {...register("confirmation")}
          error={errors.confirmation?.message}
        />
        <Feedback error={errors.root?.message} />
        <Actions busy={isSubmitting} submit={t("createAccount")} />
      </form>
      <p>
        {t("alreadyRegistered")} <Link href="/login">{t("signIn")}</Link>
      </p>
    </>
  );
}
