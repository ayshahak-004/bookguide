"use client";

import { useTheme } from "@/lib/theme";
import { useLanguage } from "@/lib/i18n";
import { SunIcon, MoonIcon } from "./icons";

export function ThemeToggle({ variant = "light" }: { variant?: "light" | "dark" }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();

  const buttonClass =
    variant === "dark"
      ? "flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
      : "flex h-8 w-8 items-center justify-center rounded-full border border-navy/15 bg-surface text-navy hover:border-navy";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? t("switchToLightModeLabel") : t("switchToDarkModeLabel")}
      className={buttonClass}
    >
      {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
    </button>
  );
}
