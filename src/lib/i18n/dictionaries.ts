import { lang } from "next/root-params";
import { defaultLocale, dir, hasLocale, locales, type Locale } from "./config";
import { en, type Dictionary } from "./dictionaries/en";
import { ur } from "./dictionaries/ur";

const dictionaries: Record<Locale, Dictionary> = { en, ur };

/**
 * Resolve the current request locale (server-only).
 * Uses next/root-params so callers never prop-drill `lang`.
 */
export async function getLocale(): Promise<Locale> {
  const locale = await lang();
  if (!locale || !hasLocale(locale)) return defaultLocale;
  return locale;
}

/** Get the dictionary for the current request locale. */
export async function getDictionary(): Promise<Dictionary> {
  return dictionaries[await getLocale()];
}

export { hasLocale, locales, defaultLocale, dir };
export type { Locale, Dictionary };
