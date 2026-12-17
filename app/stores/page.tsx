"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { allBooks, delivery } from "@/lib/catalog";
import { useLanguage } from "@/lib/i18n";
import { formatOmr } from "@/lib/format";
import {
  STORE_NAMES,
  STORE_CITIES,
  STORE_HOMEPAGES,
  STORE_LOGOS,
  STORE_LOGO_IS_WHITE,
} from "@/lib/stores";
import { TopBar } from "@/components/TopBar";
import type { StoreId } from "@/lib/types";

const STORE_ORDER: StoreId[] = ["thawaqa", "unibook", "phenuq", "rawazin"];

export default function StoresPage() {
  const { t, lang } = useLanguage();

  const bookCounts = useMemo(() => {
    const counts: Record<StoreId, number> = { thawaqa: 0, unibook: 0, phenuq: 0, rawazin: 0 };
    for (const book of allBooks) {
      const stores = new Set(book.listings.map((l) => l.store));
      for (const store of stores) counts[store]++;
    }
    return counts;
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 py-6">
      <TopBar />

      <Link href="/" className="w-fit text-sm font-medium text-navy/70 hover:text-navy">
        {t("backLabel")}
      </Link>

      <h1 className="text-xl font-bold text-navy">{t("storesPageTitle")}</h1>

      <div className="flex flex-col gap-4">
        {STORE_ORDER.map((store) => {
          const info = delivery[store];
          return (
            <section key={store} className="flex gap-4 rounded-2xl bg-surface p-4 shadow-sm">
              {/* Fixed white, not themed: mix-blend-multiply needs a light
                  backdrop to read the logo, regardless of light/dark mode. */}
              <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-white">
                <Image
                  src={STORE_LOGOS[store]}
                  alt={STORE_NAMES[store][lang]}
                  width={48}
                  height={48}
                  unoptimized
                  className={`h-10 w-auto object-contain mix-blend-multiply ${
                    STORE_LOGO_IS_WHITE[store] ? "invert" : ""
                  }`}
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h2 className="font-bold text-navy">{STORE_NAMES[store][lang]}</h2>
                <p className="text-sm text-ink-muted">
                  {t("cityLabel")}: {STORE_CITIES[store][lang]}
                </p>
                <p className="text-sm text-ink-muted">
                  {bookCounts[store]} {t("booksInSampleLabel")}
                </p>

                {info && (
                  <div className="mt-1 flex flex-col gap-0.5 text-sm text-ink-muted">
                    <p>
                      {info.fee_type === "flat"
                        ? `${t("flatFeeDescription")}: ${
                            info.flat_fee_omr !== undefined ? formatOmr(info.flat_fee_omr, lang) : t("deliveryUnknown")
                          }`
                        : t("byRegionFeeDescription")}
                    </p>
                    {typeof info.free_over_omr === "number" && (
                      <p>
                        {t("freeOverDescription")} {formatOmr(info.free_over_omr, lang)}
                      </p>
                    )}
                    <p>
                      {t("estimatedDaysLabel")}:{" "}
                      {info.estimated_days === "TODO" ? t("estimatedDaysUnknown") : info.estimated_days}
                    </p>
                  </div>
                )}

                <a
                  href={STORE_HOMEPAGES[store]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 w-fit rounded-full bg-navy-deep px-4 py-2 text-sm font-semibold text-white hover:bg-navy-light"
                >
                  {t("visitStoreLabel")}
                </a>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
