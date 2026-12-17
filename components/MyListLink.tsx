"use client";

import Link from "next/link";
import { useWishlist } from "@/lib/wishlist";
import { useLanguage } from "@/lib/i18n";
import { HeartIcon } from "./icons";

export function MyListLink({ variant = "light" }: { variant?: "light" | "dark" }) {
  const { keys } = useWishlist();
  const { t } = useLanguage();
  const color = variant === "dark" ? "text-white" : "text-navy";

  return (
    <Link href="/my-list" className={`relative flex items-center gap-1.5 text-sm font-semibold ${color}`}>
      <HeartIcon className="h-5 w-5" filled={keys.length > 0} />
      {t("myListTitle")}
      {keys.length > 0 && (
        <span className="absolute -end-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-coral text-[10px] font-bold text-white">
          {keys.length}
        </span>
      )}
    </Link>
  );
}
