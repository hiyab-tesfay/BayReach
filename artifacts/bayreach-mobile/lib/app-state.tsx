import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";
import { translate, type Locale, type TranslationKey } from "@/lib/i18n";

type AppState = { dark: boolean; toggleTheme: () => void; locale: Locale; toggleLocale: () => void; t: (key: TranslationKey, values?: { n?: string | number }) => string; savedIds: Set<number>; toggleSaved: (id: number) => void };
const Context = createContext<AppState | null>(null);

export function AppStateProvider({ children }: PropsWithChildren) {
  const [dark, setDark] = useState(true);
  const [locale, setLocale] = useState<Locale>("en");
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const value = useMemo<AppState>(() => ({
    dark,
    toggleTheme: () => setDark((value) => !value),
    locale,
    toggleLocale: () => setLocale((value) => value === "en" ? "es" : "en"),
    t: (key: TranslationKey, values?: { n?: string | number }) => translate(locale, key, values),
    savedIds,
    toggleSaved: (id: number) => setSavedIds((ids) => { const next = new Set(ids); next.has(id) ? next.delete(id) : next.add(id); return next; }),
  }), [dark, locale, savedIds]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useAppState() { const value = useContext(Context); if (!value) throw new Error("AppStateProvider missing"); return value; }
export const colors = (dark: boolean) => dark ? ({ bg: "#10171c", header: "#141c25", card: "#18212b", border: "#344152", cardBorder: "#405064", text: "#edf2f7", muted: "#9aabba", primary: "#35c1c4", onPrimary: "#102028", soft: "#16474a", neutral: "#25303c", neutralText: "#a4b3c5", green: "#175c35", greenText: "#6ce39b", amber: "#634516", amberText: "#ffd077", error: "#fca5a5" }) : ({ bg: "#f7fafb", header: "#ffffff", card: "#ffffff", border: "#d9e2e6", cardBorder: "#c6d3d9", text: "#1b2a30", muted: "#62747d", primary: "#248d8f", onPrimary: "#ffffff", soft: "#e3f4f3", neutral: "#edf2f4", neutralText: "#5f727c", green: "#ddf6e7", greenText: "#18713d", amber: "#fff0d7", amberText: "#8a5914", error: "#b91c1c" });
