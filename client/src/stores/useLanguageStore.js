import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useLanguageStore = create(
  persist(
    (set, get) => ({
      lang: "hi",
      setLang: (lang) => {
        if (typeof document !== "undefined") {
          document.documentElement.lang = lang;
        }
        set({ lang });
      },
      toggleLang: () => {
        const next = get().lang === "hi" ? "en" : "hi";
        if (typeof document !== "undefined") {
          document.documentElement.lang = next;
        }
        set({ lang: next });
      },
    }),
    {
      name: "khushi-lang",
      onRehydrateStorage: () => (state) => {
        if (typeof document !== "undefined" && state?.lang) {
          document.documentElement.lang = state.lang;
        }
      },
    }
  )
);
