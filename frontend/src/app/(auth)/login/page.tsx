"use client";
import { useLanguage } from "@/components/language";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type Login } from "@/lib/models";
import { Actions, Field, Feedback, formError } from "@/components/ui";
import { useSession } from "@/components/session";
export default function LoginPage() {
  const { t } = useLanguage();
  const { signIn, expired } = useSession();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Login>({ resolver: zodResolver(loginSchema) });
  return (
    <>
      <h1>{t("signIn")}</h1>
      {expired && <p role="status">{t("sessionExpired")}</p>}
      <form
        className="login-form"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          try {
            await signIn(values);
          } catch (e) {
            formError(e, setError);
          }
        })}
      >
        <Field
          label={t("email")}
          type="email"
          autoComplete="email"
          {...register("email")}
          error={errors.email?.message}
        />
        <Field
          label={t("password")}
          type="password"
          autoComplete="current-password"
          {...register("password")}
          error={errors.password?.message}
        />
        <Feedback error={errors.root?.message} />
        <Actions busy={isSubmitting} submit={t("signIn")} />
      </form>
      <p>
        <Link href="/register">{t("createAccount")}</Link>
      </p>
    </>
  );
}
