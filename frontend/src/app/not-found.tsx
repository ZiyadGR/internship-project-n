"use client";

import Link from "next/link";
import { useLanguage } from "@/components/language";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <main className="center-screen">
      <h1>{t("notFoundTitle")}</h1>
      <p>{t("notFoundBody")}</p>
      <Link href="/" className="btn">
        {t("backToSolutions")}
      </Link>
    </main>
  );
}
