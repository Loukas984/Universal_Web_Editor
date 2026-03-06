import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: "fr",
    interpolation: { escapeValue: false },
    resources: {
      fr: {
        translation: {
          appName: "Universal Web Editor",
          projects: "Projets",
          components: "Composants",
          properties: "Propriétés",
          export: "Exporter",
          snapshot: "Snapshot",
          undo: "Annuler",
          redo: "Rétablir",
          create: "Créer",
          delete: "Supprimer",
          rename: "Renommer",
          open: "Ouvrir",
          device: "Device",
        },
      },
    },
  });

export default i18n;
