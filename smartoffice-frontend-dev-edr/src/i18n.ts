// src/i18n.ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Import your translations
import en from "./locales/en/translation.json";
import am from "./locales/am/translation.json";
import fr from "./locales/fr/translation.json";

i18n
  .use(LanguageDetector) // Detects user language
  .use(initReactI18next) // Passes i18n instance to react-i18next
  .init({
    resources: {
      en: { translation: en },
      am: { translation: am },
      fr: { translation: fr },
    },
    fallbackLng: {
      fr: ["en"],
      default: ["am"],
    },
    detection: {
      order: ["localStorage", "cookie", "navigator"],
      caches: ["localStorage", "cookie"],
      lookupLocalStorage: "i18nextLng",
      lookupCookie: "i18nextLng",
    },
    interpolation: {
      escapeValue: false, // React already protects from XSS
    },
  });

export default i18n;
