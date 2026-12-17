"use client";

import Link from "next/link";
import { lastUpdated } from "@/lib/catalog";
import { useLanguage } from "@/lib/i18n";

export function Footer() {
  const { t, lang } = useLanguage();
  const formattedDate = lastUpdated.toLocaleDateString(lang === "ar" ? "ar-OM" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <footer className="mt-auto flex flex-col items-center gap-2 px-4 py-6 text-center text-xs text-neutral-400">
      <Link href="/about" className="font-semibold text-navy/60 hover:text-navy">
        {t("aboutLinkLabel")}
      </Link>
      <p>
        {t("lastUpdatedLabel")}: {formattedDate}
      </p>
      <p className="max-w-md">{t("footerDisclaimer")}</p>
    </footer>
  );
}
