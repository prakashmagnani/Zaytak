import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { en, ar } from "../constants/translations";

export type Language = "en" | "ar";

interface LanguageContextType {
  language: Language;
  isRTL: boolean;
  setLanguage: (lang: Language) => Promise<void>;
  t: (key: keyof typeof en) => string;
}

const LANG_KEY = "zaytak_language";

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY).then((saved) => {
      if (saved === "en" || saved === "ar") {
        setLanguageState(saved);
      }
    });
  }, []);

  const isRTL = language === "ar";

  const setLanguage = useCallback(async (lang: Language) => {
    setLanguageState(lang);
    await AsyncStorage.setItem(LANG_KEY, lang);
  }, []);

  const t = useCallback(
    (key: keyof typeof en): string => {
      const dict = language === "ar" ? ar : en;
      const val = dict[key];
      if (typeof val === "function") return String(val);
      return typeof val === "string" ? val : key;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, isRTL, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
