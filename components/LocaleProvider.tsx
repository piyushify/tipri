"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { dictionaries, en, type MessageKey, type SiteLanguage } from "@/lib/i18n/messages";

type StoredState = { language: SiteLanguage };

const STORAGE_KEY = "tipri_language";
const DEFAULT_STATE: StoredState = { language: "english" };

const listeners = new Set<() => void>();
let memory = "";

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? memory;
  } catch {
    return memory;
  }
}

function getServerSnapshot() {
  return "";
}

function parse(raw: string): StoredState {
  try {
    const value = JSON.parse(raw) as Partial<StoredState>;
    return { language: value.language === "khasi" ? "khasi" : DEFAULT_STATE.language };
  } catch {
    return DEFAULT_STATE;
  }
}

function write(next: StoredState) {
  memory = JSON.stringify(next);
  try {
    localStorage.setItem(STORAGE_KEY, memory);
  } catch {
    // storage blocked: the in-memory copy still works for this session
  }
  listeners.forEach((listener) => listener());
}

type LocaleContextValue = {
  language: SiteLanguage;
  setLanguage: (language: SiteLanguage) => void;
  t: (key: MessageKey) => string;
};

const LocaleContext = createContext<LocaleContextValue>({
  language: "english",
  setLanguage: () => {},
  t: (key) => en[key],
});

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const state = useMemo(() => (raw ? parse(raw) : DEFAULT_STATE), [raw]);
  const language = state.language;

  const setLanguage = useCallback((next: SiteLanguage) => {
    write({ language: next });
    // Reload after a locale switch so server-rendered pages and dynamic route
    // content return to their original source text before the Khasi UI layer
    // applies the translated interface. This keeps the translation complete
    // across server and client components without changing stored knowledge.
    if (typeof window !== "undefined") window.location.reload();
  }, []);

  const t = useCallback((key: MessageKey) => dictionaries[language][key] ?? en[key], [language]);

  useEffect(() => {
    document.documentElement.lang = language === "khasi" ? "kha" : "en";
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function T({ k }: { k: MessageKey }) {
  return <>{useLocale().t(k)}</>;
}
