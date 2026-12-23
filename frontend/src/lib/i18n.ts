import en, { type MessageKey } from "./messages/en";
import fr from "./messages/fr";

export type { MessageKey };
export type Locale = "en" | "fr";
export const languageCookie = "marketplace_language";

const dictionaries = { en, fr };

export type Translate = (
  key: MessageKey,
  values?: Record<string, string | number>,
) => string;

export function translate(locale: Locale): Translate {
  return (key, values) =>
    dictionaries[locale][key].replace(/\{(\w+)\}/g, (token, name) =>
      values?.[name] === undefined ? token : String(values[name]),
    );
}

export function validationText(t: Translate, message?: string) {
  if (!message) return undefined;
  if (message.startsWith("maxLength:"))
    return t("maxLength", { max: message.slice(10) });
  return Object.hasOwn(en, message) ? t(message as MessageKey) : message;
}
