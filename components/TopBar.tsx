"use client";

import { useLanguage } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";
import { MyListLink } from "./MyListLink";
import { NavLink } from "./NavLink";
import { ThemeToggle } from "./ThemeToggle";

export function TopBar() {
  const { t } = useLanguage();
  return (
    <header className="flex items-center justify-between rounded-2xl bg-navy-deep px-5 py-4 text-white shadow-sm">
      <span className="text-lg font-bold">دليل الكتب</span>
      <div className="flex items-center gap-4">
        <NavLink href="/recommend" variant="dark">
          {t("recommendNavLabel")}
        </NavLink>
        <NavLink href="/stores" variant="dark">
          {t("storesPageTitle")}
        </NavLink>
        <NavLink href="/about" variant="dark">
          {t("aboutLinkLabel")}
        </NavLink>
        <MyListLink variant="dark" />
        <ThemeToggle variant="dark" />
        <LanguageToggle variant="dark" />
      </div>
    </header>
  );
}
