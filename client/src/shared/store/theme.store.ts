import { create } from "zustand";

export type ThemeMode = "default" | "light" | "dark" | "system";
interface ThemeState { theme: ThemeMode; setTheme: (theme: ThemeMode) => void; }
const STORAGE_KEY = "eventra-theme";
const modes: ThemeMode[] = ["default", "light", "dark", "system"];

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return modes.includes(saved as ThemeMode) ? saved as ThemeMode : "default";
  } catch { return "default"; }
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: getInitialTheme(),
  setTheme: (theme) => {
    try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* Continue in-memory. */ }
    set({ theme });
  },
}));