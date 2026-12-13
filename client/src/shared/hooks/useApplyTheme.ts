import { useEffect } from "react";
import { useThemeStore } from "@/shared/store/theme.store";

export function useApplyTheme() {
  const theme = useThemeStore(state => state.theme);
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved = theme === "system" ? (media.matches ? "dark" : "light") : theme;
      root.dataset.theme = resolved;
      root.style.colorScheme = resolved;
      const color = getComputedStyle(root).getPropertyValue("--theme-browser-color").trim();
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
    };
    apply();
    if (theme !== "system") return;
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);
}