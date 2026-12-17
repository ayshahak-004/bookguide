"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import { WhatsAppIcon, CopyLinkIcon } from "./icons";

export function ShareButtons({ title }: { title: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  // Starts empty on both server and client to avoid a hydration mismatch;
  // filled in after mount, since the real URL only exists in the browser.
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading window.location after mount, not derived from props/state
    setShareUrl(window.location.href);
  }, []);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${title}\n${shareUrl}`)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API unavailable or permission denied - nothing we can do
    }
  };

  return (
    <div className="flex items-center gap-2">
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("shareOnWhatsappLabel")}
        className="flex items-center gap-1.5 rounded-full border-2 border-navy/15 bg-surface px-3 py-1.5 text-sm font-semibold text-navy hover:border-navy"
      >
        <WhatsAppIcon className="h-4 w-4" />
        {t("shareOnWhatsappLabel")}
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="flex items-center gap-1.5 rounded-full border-2 border-navy/15 bg-surface px-3 py-1.5 text-sm font-semibold text-navy hover:border-navy"
      >
        <CopyLinkIcon className="h-4 w-4" />
        {copied ? t("linkCopiedLabel") : t("copyLinkLabel")}
      </button>
    </div>
  );
}
