"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export function NavLink({
  href,
  children,
  variant = "light",
}: {
  href: string;
  children: ReactNode;
  variant?: "light" | "dark";
}) {
  const color = variant === "dark" ? "text-white/90 hover:text-white" : "text-navy/80 hover:text-navy";
  return (
    <Link href={href} className={`text-sm font-semibold ${color}`}>
      {children}
    </Link>
  );
}
