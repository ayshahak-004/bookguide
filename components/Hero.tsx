"use client";

import Image from "next/image";
import { useLanguage } from "@/lib/i18n";
import { STORE_NAMES, STORE_HOMEPAGES, STORE_LOGOS, STORE_LOGO_FILTER } from "@/lib/stores";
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
                backdrop to read the logo, regardless of light/dark mode. A
                fixed-size tile with `fill` + object-contain keeps all four
                logos the same size and centered despite very different
                source aspect ratios (Thawaqa and Unibook are wide, Phenuq
                and Rawazin are closer to square). */}
            <div className="relative h-16 w-24 overflow-hidden rounded-lg bg-white p-2">
              <Image
                src={STORE_LOGOS[store]}
                alt={STORE_NAMES[store][lang]}
                fill
                unoptimized
                className={`object-contain mix-blend-multiply ${STORE_LOGO_FILTER[store]}`}
              />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
