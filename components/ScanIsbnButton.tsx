"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLanguage } from "@/lib/i18n";
import { BarcodeIcon } from "./icons";

const READER_ELEMENT_ID = "isbn-scanner-reader";

export function ScanIsbnButton({ onScan }: { onScan: (isbn: string) => void }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [manualIsbn, setManualIsbn] = useState("");
  const [cameraError, setCameraError] = useState(false);
  // html5-qrcode is only imported dynamically below (it's heavy and
  // camera-only, so it shouldn't sit in the main bundle) - this ref just
  // needs a type, not a module-level import.
  const scannerRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    import("html5-qrcode").then(({ Html5Qrcode, Html5QrcodeSupportedFormats }) => {
      if (cancelled) return;
      const scanner = new Html5Qrcode(READER_ELEMENT_ID, {
        formatsToSupport: [Html5QrcodeSupportedFormats.EAN_13, Html5QrcodeSupportedFormats.EAN_8],
        // Lets Chrome/Edge use their native BarcodeDetector when available,
        // which reads 1D barcodes far more reliably than the JS fallback.
        useBarCodeDetectorIfSupported: true,
        verbose: false,
      });
      scannerRef.current = scanner;

      scanner
        .start(
          { facingMode: "environment" },
          // EAN-13/EAN-8 are wide and short, not square like a QR code - a
          // square scan box crops the sides off the barcode at normal
          // holding distance, so frames almost never decode. A wide box
          // matching the barcode's own proportions fixes that.
          { fps: 10, qrbox: { width: 280, height: 140 } },
          (decodedText) => {
            onScan(decodedText);
            setOpen(false);
          },
          () => {
            // per-frame "nothing decoded yet" callback - expected on most frames
          }
        )
        .catch(() => setCameraError(true));
    });

    return () => {
      cancelled = true;
      const scanner = scannerRef.current;
      if (scanner) {
        // stop() throws synchronously (not just a rejected promise) when the
        // camera never actually reached a running state - e.g. no camera
        // device, permission denied, or the modal closed before start()
        // resolved. Guard with try/catch as well as .catch().
        try {
          scanner
            .stop()
            .then(() => scanner.clear())
            .catch(() => {});
        } catch {
          try {
            scanner.clear();
          } catch {
            // nothing was ever rendered - nothing to clear
          }
        }
        scannerRef.current = null;
      }
    };
  }, [open, onScan]);

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = manualIsbn.trim();
    if (!trimmed) return;
    onScan(trimmed);
    setOpen(false);
    setManualIsbn("");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setCameraError(false);
          setOpen(true);
        }}
        aria-label={t("scanIsbnLabel")}
        className="flex h-[52px] w-[52px] flex-shrink-0 items-center justify-center rounded-full border-2 border-navy/15 bg-surface text-navy shadow-sm hover:border-navy"
      >
        <BarcodeIcon className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-navy">{t("scanIsbnLabel")}</h2>
              <button type="button" onClick={() => setOpen(false)} className="text-navy/60 hover:text-navy">
                ✕
              </button>
            </div>

            {!cameraError && <div id={READER_ELEMENT_ID} className="overflow-hidden rounded-xl" />}
            {cameraError && <p className="text-sm text-red-600">{t("scanIsbnCameraError")}</p>}

            <form onSubmit={handleManualSubmit} className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-navy">{t("scanIsbnManualLabel")}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={manualIsbn}
                  onChange={(e) => setManualIsbn(e.target.value)}
                  placeholder="978..."
                  className="flex-1 rounded-xl border-2 border-navy/15 px-3 py-2 text-navy focus:border-navy focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-navy-deep px-4 py-2 font-semibold text-white hover:bg-navy-light"
                >
                  {t("scanIsbnManualSubmit")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
