"use client";

import Image from "next/image";
import { useLanguage } from "@/lib/i18n";
import { STORE_NAMES, STORE_LOGOS, STORE_LOGO_FILTER, storeSearchUrl } from "@/lib/stores";
import type { StoreId } from "@/lib/types";
import { BookSearchIllustration } from "./icons";

const STORE_ORDER: StoreId[] = ["thawaqa", "unibook", "phenuq", "rawazin"];

export function NotFoundState({ query, onClear }: { query: string; onClear: () => void }) {
  const { t, lang } = useLanguage();
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center">
      <BookSearchIllustration className="h-36 w-36" />
      <h2 className="text-lg font-bold text-navy">{t("notFoundTitle")}</h2>
      <p className="max-w-sm text-sm text-ink-muted">{t("notFoundSubtitle")}</p>
      <button
        type="button"
        onClick={onClear}
        className="rounded-full bg-navy-deep px-5 py-2.5 font-semibold text-white hover:bg-navy-light"
      >
        {t("clearSearchButton")}
      </button>

      <div className="mt-4 flex w-full flex-col items-center gap-3 border-t border-navy/10 pt-6">
        <p className="max-w-sm text-sm text-ink-muted">{t("notFoundExternalHint")}</p>
        <div className="grid w-full max-w-sm grid-cols-2 gap-3 sm:grid-cols-4">
          {STORE_ORDER.map((store) => (
            <a
              key={store}
              href={storeSearchUrl(store, query)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-2 rounded-2xl bg-surface p-3 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative h-10 w-full overflow-hidden rounded bg-white p-1">
                <Image
                  src={STORE_LOGOS[store]}
                  alt={STORE_NAMES[store][lang]}
                  fill
                  unoptimized
                  className={`object-contain mix-blend-multiply ${STORE_LOGO_FILTER[store]}`}
                />
              </div>
              <span className="text-xs font-semibold text-navy">{STORE_NAMES[store][lang]}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
