import { Check, Monitor, Moon, Palette, Sun } from "lucide-react";
import { useState } from "react";
import { useThemeStore, type ThemeMode } from "@/shared/store/theme.store";

const options: {
  value: ThemeMode;
  label: string;
  hint: string;
  icon: typeof Sun;
}[] = [
  {
    value: "default",
    label: "Default",
    hint: "Signature event look",
    icon: Palette,
  },
  { value: "light", label: "Light", hint: "Premium light", icon: Sun },
  { value: "dark", label: "Dark", hint: "Premium dark", icon: Moon },
  {
    value: "system",
    label: "System",
    hint: "Follow your device",
    icon: Monitor,
  },
];

export function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const active = options.find((item) => item.value === theme) ?? options[0];
  const ActiveIcon = active.icon;
  return (
    <div className="theme-switcher">
      <button
        className="theme-trigger"
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <ActiveIcon size={16} />
        <span>{active.label}</span>
        <span className="theme-chevron">▼</span>
      </button>
      {open && (
        <>
          <button
            className="theme-dismiss"
            type="button"
            aria-label="Close theme menu"
            onClick={() => setOpen(false)}
          />
          <div
            className="theme-menu"
            role="menu"
            aria-label="Choose appearance"
          >
            <div className="theme-menu-heading">Appearance</div>
            {options.map(({ value, label, hint, icon: Icon }) => (
              <button
                key={value}
                className={`theme-option ${theme === value ? "is-active" : ""}`}
                type="button"
                role="menuitemradio"
                aria-checked={theme === value}
                onClick={() => {
                  setTheme(value);
                  setOpen(false);
                }}
              >
                <span className="theme-option-icon">
                  <Icon size={17} />
                </span>
                <span className="theme-option-copy">
                  <strong>{label}</strong>
                  <small>{hint}</small>
                </span>
                {theme === value && <Check size={16} />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
