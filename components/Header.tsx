"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";
import { MyListLink } from "./MyListLink";
import { NavLink } from "./NavLink";
import { ThemeToggle } from "./ThemeToggle";
import { MenuIcon, CloseIcon } from "./icons";

export function Header() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <header className="rounded-2xl bg-navy-deep text-white shadow-sm">
      <div className="flex items-center justify-between px-5 py-4">
        <Link href="/" className="text-lg font-bold">
          دليل الكتب
        </Link>

        {/* Desktop nav: full row, always visible from the sm breakpoint up. */}
        <nav className="hidden items-center gap-4 sm:flex">
          <NavLink href="/" variant="dark">
            {t("homeNavLabel")}
          </NavLink>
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
        </nav>

        {/* Mobile: everything collapses behind a hamburger button. */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={t("menuLabel")}
          aria-expanded={open}
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10 sm:hidden"
        >
          {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav className="flex flex-col items-start gap-4 border-t border-white/10 px-5 py-4 sm:hidden">
          <NavLink href="/" variant="dark">
            {t("homeNavLabel")}
          </NavLink>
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
          <div className="flex items-center gap-2">
            <ThemeToggle variant="dark" />
            <LanguageToggle variant="dark" />
          </div>
        </nav>
      )}
    </header>
  );
}
