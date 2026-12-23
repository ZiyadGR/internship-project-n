"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { languageCookie, translate, type Locale } from "@/lib/i18n";

const LanguageContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
}>({
  locale: "en",
  setLocale: () => {},
});

export function LanguageProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const [locale, setLocale] = useState(initialLocale);
  function changeLanguage(next: Locale) {
    document.documentElement.lang = next;
    document.cookie =
      languageCookie + "=" + next + "; path=/; max-age=31536000; SameSite=Lax";
    setLocale(next);
  }
  return (
    <LanguageContext.Provider value={{ locale, setLocale: changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const { locale, setLocale } = useContext(LanguageContext);
  return { locale, setLocale, t: translate(locale) };
}

export function LanguageSelect() {
  const { locale, setLocale, t } = useLanguage();
  return (
    <select
      className="language-select"
      aria-label={t("language")}
      value={locale}
      onChange={(event) => setLocale(event.target.value === "fr" ? "fr" : "en")}
    >
      <option value="en" lang="en">
        English
      </option>
      <option value="fr" lang="fr">
        Français
      </option>
    </select>
  );
}
