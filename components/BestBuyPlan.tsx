"use client";

import { useLanguage } from "@/lib/i18n";
import { formatOmr } from "@/lib/format";
import { STORE_NAMES } from "@/lib/stores";
import type { BuyPlanResult } from "@/lib/bestPlan";

export function BestBuyPlan({ result }: { result: BuyPlanResult }) {
  const { t, lang } = useLanguage();
  const { best, worst, savings_omr, unavailable } = result;

  if (!best) return null;

  const isSplit = best.stores.length > 1;

  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="text-lg font-bold text-navy">{t("bestWayToBuyTitle")}</h2>
      <p className="text-sm font-semibold text-navy/70">
        {isSplit ? t("planSplitLabel") : t("planSingleStoreLabel")}
      </p>

      <div className="flex flex-col gap-3">
        {best.stores.map((storePlan) => (
          <div key={storePlan.store} className="rounded-xl border border-navy/10 p-3">
            <p className="font-semibold text-navy">{STORE_NAMES[storePlan.store][lang]}</p>
            <ul className="mt-1 space-y-0.5 text-sm text-neutral-600">
              {storePlan.items.map(({ book, listing }) => (
                <li key={book.key} className="flex justify-between gap-2">
                  <span className="truncate">{book.title}</span>
                  <span className="flex-shrink-0">{formatOmr(listing.price_omr, lang)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex justify-between text-sm text-neutral-600">
              <span>{t("deliveryFeeLabel")}</span>
              <span>
                {storePlan.free_shipping
                  ? t("freeShipping")
                  : storePlan.delivery_fee_omr !== null
                    ? formatOmr(storePlan.delivery_fee_omr, lang)
                    : t("deliveryUnknown")}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-navy/10 pt-3">
        <span className="font-bold text-navy">{t("grandTotalLabel")}</span>
        <span className="text-lg font-bold text-navy">
          {best.total_omr !== null ? formatOmr(best.total_omr, lang) : "—"}
        </span>
      </div>

      {savings_omr !== null && worst && best.total_omr !== worst.total_omr && (
        <div className="flex items-center justify-between rounded-xl bg-gold/15 px-3 py-2">
          <span className="text-sm font-semibold text-navy">{t("savingsLabel")}</span>
          <span className="font-bold text-navy">{formatOmr(savings_omr, lang)}</span>
        </div>
      )}

      {unavailable.length > 0 && (
        <p className="text-xs text-neutral-500">
          {t("unavailableNote")} {unavailable.map((b) => b.title).join("، ")}
        </p>
      )}
    </section>
  );
}
