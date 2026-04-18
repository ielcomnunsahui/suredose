import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import en from "./locales/en";
import pcm from "./locales/pcm";
import yo from "./locales/yo";
import ha from "./locales/ha";
import ig from "./locales/ig";

export const SUPPORTED_LANGS = ["en", "pcm", "yo", "ha", "ig"] as const;
export type AppLang = (typeof SUPPORTED_LANGS)[number];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      pcm: { translation: pcm },
      yo: { translation: yo },
      ha: { translation: ha },
      ig: { translation: ig },
    },
    fallbackLng: "en",
    supportedLngs: SUPPORTED_LANGS,
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: "suredose:lang",
      caches: ["localStorage"],
    },
  });

export default i18n;
