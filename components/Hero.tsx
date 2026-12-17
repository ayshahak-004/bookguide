"use client";

import Image from "next/image";
import { useLanguage } from "@/lib/i18n";
import { STORE_NAMES, STORE_HOMEPAGES, STORE_LOGOS, STORE_LOGO_IS_WHITE } from "@/lib/stores";
import { LanguageToggle } from "./LanguageToggle";
import { MyListLink } from "./MyListLink";
import { NavLink } from "./NavLink";
import { ThemeToggle } from "./ThemeToggle";
import type { StoreId } from "@/lib/types";

const STORE_ORDER: StoreId[] = ["thawaqa", "unibook", "phenuq", "rawazin"];

export function HomeHeader({ lastUpdated }: { lastUpdated: Date }) {
  const { t, lang } = useLanguage();
  const formattedDate = lastUpdated.toLocaleDateString(lang === "ar" ? "ar-OM" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="flex flex-col items-center gap-4 pt-4 text-center">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-4">
          <NavLink href="/stores">{t("storesPageTitle")}</NavLink>
          <MyListLink />
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageToggle />
        </div>
      </div>

      <div>
        <h1 className="text-4xl font-extrabold text-navy">دليل الكتب</h1>
        <p className="mt-1 text-xl font-semibold text-navy/70">Book Guide</p>
      </div>

      <p className="text-sm text-ink-muted">{t("appSubtitle")}</p>
      <p className="text-xs text-ink-muted">
        {t("lastUpdatedLabel")}: {formattedDate}
      </p>
    </div>
  );
}

export function ParticipatingStores() {
  const { t, lang } = useLanguage();

  return (
    <div className="w-full text-center">
      <p className="mb-3 text-sm font-semibold text-navy">{t("participatingStores")}</p>
      <div className="flex flex-wrap justify-center gap-4">
        {STORE_ORDER.map((store) => (
          <a
            key={store}
            href={STORE_HOMEPAGES[store]}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1.5"
          >
            {/* Fixed white, not themed: mix-blend-multiply needs a light
                backdrop to read the logo, regardless of light/dark mode. */}
            <div className="rounded-lg bg-white p-1.5">
              <Image
                src={STORE_LOGOS[store]}
                alt={STORE_NAMES[store][lang]}
                width={56}
                height={48}
                unoptimized
                className={`h-12 w-auto object-contain mix-blend-multiply ${STORE_LOGO_IS_WHITE[store] ? "invert" : ""}`}
              />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
