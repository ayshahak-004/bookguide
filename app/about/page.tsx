"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { TopBar } from "@/components/TopBar";

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 py-6">
      <TopBar />

      <Link href="/" className="w-fit text-sm font-medium text-navy/70 hover:text-navy">
        {t("backLabel")}
      </Link>

      <h1 className="text-xl font-bold text-navy">{t("aboutPageTitle")}</h1>

      <section className="flex flex-col gap-2 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-bold text-navy">{t("aboutIntroTitle")}</h2>
        <p className="text-sm text-neutral-600">{t("aboutIntroBody")}</p>
      </section>

      <section className="flex flex-col gap-2 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-bold text-navy">{t("howItWorksTitle")}</h2>
        <ol className="flex flex-col gap-2 text-sm text-neutral-600">
          <li>1. {t("howItWorksStep1")}</li>
          <li>2. {t("howItWorksStep2")}</li>
          <li>3. {t("howItWorksStep3")}</li>
        </ol>
      </section>

      <section className="flex flex-col gap-2 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-bold text-navy">{t("aboutLimitationsTitle")}</h2>
        <p className="text-sm text-neutral-600">{t("aboutLimitationsBody")}</p>
      </section>
    </div>
  );
}
