"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useLanguage } from "@/lib/i18n";
import { isIsbnInCatalog } from "@/lib/catalog";
import { lookupTitleByIsbn } from "@/lib/isbnLookup";
import { BarcodeIcon } from "./icons";
import type { Html5QrcodeSupportedFormats as FormatsEnum } from "html5-qrcode";

const READER_ELEMENT_ID = "isbn-scanner-reader";
const PHOTO_READER_ELEMENT_ID = "isbn-scanner-photo-reader";

// A phone photo can be huge (12-48MP) and in any rotation. The JS barcode
// decoder html5-qrcode falls back to on browsers without a native
// BarcodeDetector (every iOS Safari) does best on a moderately-sized image,
// and - unlike a QR code - a 1D barcode has no finder pattern to tell the
// decoder which way is "up", so a photo taken with the phone held upright
// against a barcode printed sideways on the book needs to be tried in more
// than one rotation. This renders the captured photo at a capped size in
// all four 90-degree rotations so scanFile gets a real shot at each one.
async function prepareScanCandidates(file: File, maxDim = 1600): Promise<File[]> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return [file];

  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const baseWidth = Math.round(bitmap.width * scale);
  const baseHeight = Math.round(bitmap.height * scale);

  const toFile = (canvas: HTMLCanvasElement) =>
    new Promise<File | null>((resolve) => {
      canvas.toBlob(
        (blob) => resolve(blob ? new File([blob], file.name, { type: "image/jpeg" }) : null),
        "image/jpeg",
        0.92
      );
    });

  const rotated = async (degrees: number) => {
    const swap = degrees === 90 || degrees === 270;
    const canvas = document.createElement("canvas");
    canvas.width = swap ? baseHeight : baseWidth;
    canvas.height = swap ? baseWidth : baseHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((degrees * Math.PI) / 180);
    ctx.drawImage(bitmap, -baseWidth / 2, -baseHeight / 2, baseWidth, baseHeight);
    return toFile(canvas);
  };

  const candidates = await Promise.all([0, 90, 180, 270].map(rotated));
  const usable = candidates.filter((f): f is File => f !== null);
  return usable.length > 0 ? usable : [file];
}

function barcodeFormats(formats: typeof FormatsEnum) {
  // ISBN barcodes on books are EAN-13 (occasionally EAN-8 for small
  // editions); UPC_A/UPC_E are included too since some store-branded
  // stickers cover the ISBN barcode with a UPC one. QR is intentionally
  // excluded - restricting the decoder to formats that can actually occur
  // here cuts down on false "no match" frames.
  return [formats.EAN_13, formats.EAN_8, formats.UPC_A, formats.UPC_E];
}

export function ScanIsbnButton({ onScan }: { onScan: (isbn: string) => void }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [manualIsbn, setManualIsbn] = useState("");
  const [cameraError, setCameraError] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [isDecodingPhoto, setIsDecodingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [successFlash, setSuccessFlash] = useState(false);
  // html5-qrcode is only imported dynamically below (it's heavy and
  // camera-only, so it shouldn't sit in the main bundle) - these refs just
  // need a type, not a module-level import.
  const scannerRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Both the live scanner and the "take a photo" path can produce a decode;
  // this guards against handling more than one for the same modal session
  // (the live scanner keeps calling its success callback every frame until
  // it's actually stopped, which only happens once state updates settle).
  const processingRef = useRef(false);

  const resolveAndEmit = useCallback(
    async (rawText: string) => {
      if (processingRef.current) return;
      processingRef.current = true;

      try {
        scannerRef.current?.pause(true);
      } catch {
        // not running yet / already stopped - nothing to pause
      }

      try {
        navigator.vibrate?.(200);
      } catch {
        // Vibration API isn't supported (e.g. iOS Safari) - the flash below still gives feedback.
      }
      setSuccessFlash(true);
      window.setTimeout(() => setSuccessFlash(false), 250);

      const isbn = rawText.replace(/[^0-9]/g, "") || rawText.trim();

      if (isIsbnInCatalog(isbn)) {
        setOpen(false);
        onScan(isbn);
        return;
      }

      // Not in our sample catalog - ask Open Library/Google Books for the
      // title so the search can still find it by name. Only the raw ISBN
      // (which will show "not found", same as before) is left if that fails too.
      setIsResolving(true);
      const title = await lookupTitleByIsbn(isbn);
      setIsResolving(false);
      setOpen(false);
      onScan(title ?? isbn);
    },
    [onScan]
  );

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    processingRef.current = false;

    import("html5-qrcode").then(({ Html5Qrcode, Html5QrcodeSupportedFormats }) => {
      if (cancelled) return;

      const makeScanner = () =>
        new Html5Qrcode(READER_ELEMENT_ID, {
          formatsToSupport: barcodeFormats(Html5QrcodeSupportedFormats),
          // Lets Chrome/Edge use their native BarcodeDetector when available,
          // which reads 1D barcodes far more reliably than the JS fallback -
          // html5-qrcode falls back to its own decoder automatically on
          // browsers (like Safari) that don't support it.
          useBarCodeDetectorIfSupported: true,
          verbose: false,
        });

      // EAN-13/EAN-8/UPC are wide and short, not square like a QR code - a
      // square scan box crops the sides off the barcode at normal holding
      // distance, so frames almost never decode. A wide box matching the
      // visible frame and the barcode's own proportions fixes that.
      const scanConfig = { fps: 10, qrbox: { width: 300, height: 150 } };
      const onDecode = (decodedText: string) => void resolveAndEmit(decodedText);
      const onFrame = () => {
        // per-frame "nothing decoded yet" callback - expected on most frames
      };

      const primary = makeScanner();
      scannerRef.current = primary;

      primary
        .start(
          { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
          scanConfig,
          onDecode,
          onFrame
        )
        .catch(() => {
          if (cancelled) return;
          // Some browsers (notably older iOS Safari builds) reject
          // getUserMedia outright over a resolution constraint it can't
          // exactly satisfy, even though "ideal" is meant to be a
          // preference, not a requirement. Retry with just the camera
          // facing - that's accepted far more universally - before
          // actually giving up on the camera. This MUST be a fresh
          // Html5Qrcode instance: retrying start() on the same instance
          // that just failed can throw "Cannot transition to a new state,
          // already under transition" because its internal state manager
          // isn't reliably reset in time for a second call.
          const fallback = makeScanner();
          scannerRef.current = fallback;
          fallback
            .start({ facingMode: "environment" }, scanConfig, onDecode, onFrame)
            .catch(() => setCameraError(true));
        });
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
  }, [open, resolveAndEmit]);

  const handlePhotoCapture = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPhotoError(false);
    setIsDecodingPhoto(true);
    try {
      const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");
      const photoScanner = new Html5Qrcode(PHOTO_READER_ELEMENT_ID, {
        formatsToSupport: barcodeFormats(Html5QrcodeSupportedFormats),
        useBarCodeDetectorIfSupported: true,
        verbose: false,
      });

      const candidates = await prepareScanCandidates(file);
      let decodedText: string | null = null;
      for (const candidate of candidates) {
        try {
          decodedText = await photoScanner.scanFile(candidate, false);
          break;
        } catch {
          // this rotation didn't decode - try the next one
        }
      }
      photoScanner.clear();

      if (!decodedText) {
        setPhotoError(true);
        return;
      }
      await resolveAndEmit(decodedText);
    } catch {
      setPhotoError(true);
    } finally {
      setIsDecodingPhoto(false);
    }
  };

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
          setPhotoError(false);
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

            {!cameraError && (
              <div className="relative overflow-hidden rounded-xl">
                <div id={READER_ELEMENT_ID} />
                <div
                  aria-hidden
                  className={`pointer-events-none absolute inset-0 bg-white transition-opacity duration-200 ${
                    successFlash ? "opacity-70" : "opacity-0"
                  }`}
                />
                {isResolving && (
                  <div className="absolute inset-0 flex items-center justify-center bg-surface/90">
                    <p className="text-sm font-semibold text-navy">{t("scanIsbnLookingUpLabel")}</p>
                  </div>
                )}
              </div>
            )}
            {cameraError && <p className="text-sm text-red-600">{t("scanIsbnCameraError")}</p>}

            {/* Hidden container html5-qrcode needs to exist in the DOM to decode
                a captured photo into - never shown, so it's placed off-screen
                rather than display:none, which can upset its internal canvas sizing. */}
            <div id={PHOTO_READER_ELEMENT_ID} className="absolute -left-[9999px] h-px w-px overflow-hidden" />

            <div className="flex flex-col gap-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  void handlePhotoCapture(e);
                }}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isDecodingPhoto}
                className="rounded-xl border-2 border-navy/15 px-4 py-2 font-semibold text-navy hover:border-navy disabled:opacity-60"
              >
                {isDecodingPhoto ? t("scanIsbnLookingUpLabel") : t("scanIsbnTakePhotoLabel")}
              </button>
              {photoError && <p className="text-sm text-red-600">{t("scanIsbnPhotoNotFoundLabel")}</p>}
            </div>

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
