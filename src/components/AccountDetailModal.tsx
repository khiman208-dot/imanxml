"use client";

import { useRef, useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  Tag,
  Lock,
  Sparkles,
  Zap,
  Maximize2,
} from "lucide-react";
import { STORE_CONFIG, buildWaUrl, formatIdr } from "@/lib/constants";
import { computeAccountPrice } from "@/lib/pricing";
import type { AccountItem, FlashSaleConfig } from "@/lib/types";

interface AccountDetailModalProps {
  account: AccountItem | null;
  flashSale: FlashSaleConfig;
  whatsappIntl?: string;
  whatsappDisplay?: string;
  onClose: () => void;
}

export default function AccountDetailModal({
  account,
  flashSale,
  whatsappIntl = STORE_CONFIG.whatsappIntl,
  whatsappDisplay = STORE_CONFIG.whatsappDisplay,
  onClose,
}: AccountDetailModalProps) {
  const [imgIdx, setImgIdx] = useState(0);
  const [prevId, setPrevId] = useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  if (!account) return null;

  if (account.id !== prevId) {
    setPrevId(account.id);
    setImgIdx(0);
    setZoomOpen(false);
  }

  const pricing = computeAccountPrice(
    account.price,
    account.discount_percent || 0,
    account.status,
    flashSale
  );

  const images =
    account.images && account.images.length > 0
      ? account.images
      : ["/images/heroes/hayabusa.webp"];

  const safeIdx = imgIdx % images.length;

  const goPrev = () => setImgIdx((i) => (i - 1 + images.length) % images.length);
  const goNext = () => setImgIdx((i) => (i + 1) % images.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null || images.length <= 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
      if (dx > 0) goPrev();
      else goNext();
    }
  };

  const priceSummary = pricing.hasDiscount
    ? `${formatIdr(pricing.finalPrice)} (Harga normal ${formatIdr(
        pricing.originalPrice
      )}, diskon ${pricing.totalDiscount}%)`
    : formatIdr(pricing.finalPrice);

  const buyMessage = [
    `Halo Admin imannnxml, saya tertarik untuk BELI akun ini:`,
    `Kode Akun: ${account.code}`,
    account.lane_category ? `Kategori Lane: ${account.lane_category}` : null,
    `Judul: ${account.title}`,
    `Harga: ${priceSummary} (${account.negotiable ? "Bisa Ditawar / Nego" : "Harga Pas / Nett"})`,
    `Apakah akun ini masih tersedia?`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-2 backdrop-blur-md sm:items-center sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-4xl overflow-x-hidden overflow-y-auto rounded-2xl border border-white/15 bg-[#121319] shadow-2xl">
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#161820] px-3.5 py-2.5 sm:px-5 sm:py-3.5">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="rounded-md bg-[#ffd31b]/15 px-2 py-0.5 text-[11px] font-extrabold text-[#ffd31b] sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs">
              {account.code}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold sm:px-2.5 sm:text-xs ${
                account.status === "available"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : account.status === "booked"
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-red-500/15 text-red-300"
              }`}
            >
              {account.status === "available"
                ? "Tersedia"
                : account.status === "booked"
                ? "Sedang Dibooking"
                : "Terjual"}
            </span>
            {account.lane_category && (
              <span className="rounded-full border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 text-[11px] font-bold text-sky-200 sm:px-2.5 sm:text-xs">
                {account.lane_category}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail akun"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        <div className="grid gap-3.5 p-3 sm:gap-6 sm:p-6 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Swipeable Screenshot Slider */}
          <div className="min-w-0">
            <div
              className="relative aspect-[16/9] w-full touch-pan-y overflow-hidden rounded-xl border border-white/10 bg-[#090a0e] select-none"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                className="flex h-full w-full transition-transform duration-300 ease-out"
                style={{ transform: `translateX(-${safeIdx * 100}%)` }}
              >
                {images.map((src, idx) => (
                  <div
                    key={`${src}-${idx}`}
                    className="flex h-full w-full shrink-0 items-center justify-center bg-[#090a0e]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${account.title} - foto ${idx + 1}`}
                      className="max-h-full max-w-full object-contain"
                      draggable={false}
                    />
                  </div>
                ))}
              </div>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Foto sebelumnya"
                    onClick={goPrev}
                    className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black sm:h-9 sm:w-9"
                  >
                    <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Foto berikutnya"
                    onClick={goNext}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black sm:h-9 sm:w-9"
                  >
                    <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                  <span className="absolute right-2 top-2 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                    {safeIdx + 1} / {images.length}
                  </span>
                </>
              )}
              <button
                type="button"
                aria-label="Perbesar screenshot"
                onClick={() => setZoomOpen(true)}
                className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-lg bg-black/75 text-[#ffd31b] backdrop-blur-sm transition hover:bg-black"
                title="Perbesar screenshot"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {images.length > 1 && (
              <div className="mt-2 flex min-w-0 items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5">
                  {images.map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setImgIdx(idx)}
                      className={`h-9 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-[#090a0e] transition sm:h-12 sm:w-20 ${
                        idx === safeIdx
                          ? "border-[#ffd31b]"
                          : "border-white/15 opacity-70 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="h-full w-full object-contain" />
                    </button>
                  ))}
                </div>
                <span className="shrink-0 text-[10px] text-zinc-400 sm:hidden">
                  Geser foto ↔
                </span>
              </div>
            )}
          </div>

          {/* Compact Account Info */}
          <div className="flex min-w-0 flex-col">
            {/* Judul Post */}
            <h3 className="font-display text-xl font-bold leading-tight text-white sm:text-3xl">
              {account.title}
            </h3>

            {/* Keterangan Bisa Ditawar atau Tidak — tepat di bawah judul, DI LUAR kolom deskripsi */}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {account.negotiable ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 sm:px-3 sm:py-1 sm:text-xs">
                  <Tag className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  Bisa Ditawar (Nego)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-zinc-500/40 bg-zinc-700/30 px-2.5 py-0.5 text-[11px] font-bold text-zinc-200 sm:px-3 sm:py-1 sm:text-xs">
                  <Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  Tidak Bisa Ditawar (Harga Pas)
                </span>
              )}

              {pricing.hasDiscount && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white sm:px-3 sm:py-1 sm:text-xs">
                  {pricing.isFlashApplied && <Zap className="h-3 w-3 fill-white" />}
                  Diskon {pricing.totalDiscount}%
                </span>
              )}
            </div>

            {/* Harga Akun + Compound Discount */}
            <div className="mt-2.5 rounded-xl border border-[#ffd31b]/30 bg-[#ffd31b]/10 px-3.5 py-2.5 sm:mt-4 sm:px-4 sm:py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 sm:text-xs">
                  Harga Akun
                </span>
                {pricing.hasDiscount && (
                  <span className="text-xs font-semibold text-zinc-400 line-through">
                    {formatIdr(pricing.originalPrice)}
                  </span>
                )}
              </div>
              <p className="font-display mt-0.5 text-2xl font-extrabold leading-none text-[#ffd31b] sm:text-3xl">
                {formatIdr(pricing.finalPrice)}
              </p>
              {pricing.hasDiscount && (
                <p className="mt-1.5 text-[11px] text-zinc-300">
                  {pricing.basicDiscount > 0 && pricing.flashDiscount > 0
                    ? `Diskon Basic ${pricing.basicDiscount}% + Flash Sale ${pricing.flashDiscount}% (Compound Total ${pricing.totalDiscount}%)`
                    : pricing.flashDiscount > 0
                    ? `Promo Flash Sale ${pricing.flashDiscount}% aktif`
                    : `Diskon ${pricing.basicDiscount}%`}
                </p>
              )}
            </div>

            {/* Quick Specs */}
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] sm:mt-4 sm:gap-2.5 sm:text-xs">
              <div className="rounded-lg border border-white/10 bg-[#0b0c10] p-2 sm:rounded-xl sm:p-3">
                <span className="text-zinc-400">Rank</span>
                <p className="mt-0.5 truncate font-bold text-white">{account.rank}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0b0c10] p-2 sm:rounded-xl sm:p-3">
                <span className="text-zinc-400">Total Skin</span>
                <p className="mt-0.5 font-bold text-white">{account.total_skins} Skin</p>
              </div>
              <div className="col-span-2 rounded-lg border border-white/10 bg-[#0b0c10] p-2 sm:rounded-xl sm:p-3">
                <span className="text-zinc-400">Status Bind / Keamanan</span>
                <p className="mt-0.5 font-bold text-white">{account.bind_status}</p>
              </div>
            </div>

            {/* Deskripsi / Detail Akun */}
            <div className="mt-2.5 rounded-xl border border-white/10 bg-[#0b0c10] p-3 sm:mt-4 sm:p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 sm:text-xs">
                Deskripsi &amp; Detail Akun
              </p>
              <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-zinc-200 sm:mt-2 sm:text-sm">
                {account.description || "Detail lengkap akun tersedia lewat chat admin."}
              </p>

              {(account.heroes?.length > 0 || account.skins?.length > 0) && (
                <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2.5 sm:mt-3 sm:space-y-2 sm:pt-3">
                  {account.heroes?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {account.heroes.map((h) => (
                        <span
                          key={h}
                          className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-200 sm:rounded-md sm:px-2 sm:text-[11px]"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  )}
                  {account.skins?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {account.skins.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 rounded border border-[#ffd31b]/30 bg-[#ffd31b]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#ffe885] sm:rounded-md sm:px-2 sm:text-[11px]"
                        >
                          <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Buy Button */}
            <div className="mt-3.5 sm:mt-5">
              <a
                href={buildWaUrl(buyMessage, whatsappIntl)}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold uppercase tracking-wide transition sm:py-3.5 sm:text-sm ${
                  account.status === "sold"
                    ? "border border-white/20 bg-white/10 text-zinc-300 hover:bg-white/15"
                    : "bg-[#ffd31b] text-[#08090d] shadow-lg shadow-[#ffd31b]/20 hover:bg-[#ffe152]"
                }`}
              >
                <MessageCircle className="h-4 w-4" />
                {account.status === "sold" ? "Akun Terjual — Tanya Stok Serupa" : "Beli Akun Ini via WhatsApp"}
              </a>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-zinc-400 sm:text-[11px]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#ffd31b]" />
                Transaksi resmi hanya lewat WhatsApp Admin {whatsappDisplay}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox for Detailed Skin Inspection */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/95 p-3 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomOpen(false);
          }}
        >
          <div className="mb-2 flex w-full max-w-5xl items-center justify-between text-xs text-zinc-300">
            <span className="font-bold text-[#ffd31b]">
              {account.code} • Foto {safeIdx + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white/20"
              aria-label="Tutup perbesar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="relative flex max-h-[82dvh] w-full max-w-5xl items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[safeIdx]}
              alt={`${account.title} - zoom ${safeIdx + 1}`}
              className="max-h-[80dvh] w-auto max-w-full rounded-xl object-contain"
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Foto sebelumnya"
                  className="absolute left-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Foto berikutnya"
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
