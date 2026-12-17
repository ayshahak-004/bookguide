"use client";

import Link from "next/link";
import { useLanguage, type TranslationKey } from "@/lib/i18n";
import {
  SearchIcon,
  SparkleIcon,
  HeartIcon,
  TrendDownIcon,
  RefreshIcon,
  CoinIcon,
  StoreIcon,
} from "./icons";

const FEATURES: { href: string; Icon: typeof SearchIcon; labelKey: TranslationKey }[] = [
  { href: "/", Icon: SearchIcon, labelKey: "featureSearchTitle" },
  { href: "/recommend", Icon: SparkleIcon, labelKey: "recommendPageTitle" },
  { href: "/my-list", Icon: HeartIcon, labelKey: "bestWayToBuyTitle" },
  { href: "/section/priceDropped", Icon: TrendDownIcon, labelKey: "priceDroppedSection" },
  { href: "/section/backInStock", Icon: RefreshIcon, labelKey: "backInStockSection" },
  { href: "/section/under3Omr", Icon: CoinIcon, labelKey: "under3OmrSection" },
  { href: "/stores", Icon: StoreIcon, labelKey: "featureStoresTitle" },
];

export function WhatYouCanDo() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-bold text-navy">{t("whatYouCanDoTitle")}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {FEATURES.map(({ href, Icon, labelKey }) => (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center gap-2 rounded-2xl bg-surface p-4 text-center shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-coral/15 text-coral">
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-xs font-semibold text-navy">{t(labelKey)}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
