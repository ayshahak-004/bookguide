"use client";

import { useWishlist } from "@/lib/wishlist";
import { HeartIcon } from "./icons";

export function WishlistButton({ bookKey }: { bookKey: string }) {
  const { has, toggle } = useWishlist();
  const active = has(bookKey);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(bookKey);
      }}
      aria-pressed={active}
      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
        active ? "text-coral" : "text-navy/30 hover:text-navy/60"
      }`}
    >
      <HeartIcon className="h-5 w-5" filled={active} />
    </button>
  );
}
