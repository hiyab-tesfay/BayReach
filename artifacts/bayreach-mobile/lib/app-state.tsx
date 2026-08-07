import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";

type AppState = { dark: boolean; toggleTheme: () => void; savedIds: Set<number>; toggleSaved: (id: number) => void };
const Context = createContext<AppState | null>(null);

export function AppStateProvider({ children }: PropsWithChildren) {
  const [dark, setDark] = useState(true);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const value = useMemo(() => ({
    dark, toggleTheme: () => setDark((value) => !value), savedIds,
    toggleSaved: (id: number) => setSavedIds((ids) => { const next = new Set(ids); next.has(id) ? next.delete(id) : next.add(id); return next; }),
  }), [dark, savedIds]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useAppState() { const value = useContext(Context); if (!value) throw new Error("AppStateProvider missing"); return value; }
export const colors = (dark: boolean) => dark ? ({ bg: "#10171c", card: "#18212b", border: "#344152", text: "#edf2f7", muted: "#9aabba", primary: "#35c1c4", soft: "#16474a", green: "#175c35", amber: "#634516" }) : ({ bg: "#f8fafb", card: "#ffffff", border: "#dce5e7", text: "#1b2a30", muted: "#687980", primary: "#248d8f", soft: "#e3f4f3", green: "#ddf6e7", amber: "#fff0d7" });
