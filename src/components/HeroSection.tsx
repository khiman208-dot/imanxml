"use client";

import { useRef, useState } from "react";
import {
  ShoppingBag,
  Swords,
  ShieldCheck,
  Sparkles,
  Maximize2,
  X,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";
import { HERO_ARTWORKS, STORE_CONFIG, buildWaUrl } from "@/lib/constants";
import type { TradeTab } from "@/components/TradeModal";

interface HeroSectionProps {
  onOpenTrade: (tab: TradeTab) => void;
}

export default function HeroSection({ onOpenTrade }: HeroSectionProps) {
  const [heroIdx, setHeroIdx] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const activeHero = HERO_ARTWORKS[heroIdx];

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.35 * Math.abs(dy)) {
      setHeroIdx((prev) => (prev + (dx > 0 ? -1 : 1) + HERO_ARTWORKS.length) % HERO_ARTWORKS.length);
    }
  };

  return (
    <section
      id="beranda"
      className="relative isolate overflow-hidden border-b border-white/10 bg-[#08090d]"
    >
      {/* Desktop Full-Bleed Hero Visual */}
      <div className="pointer-events-none absolute inset-0 -z-10 hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeHero.image}
          alt={`${activeHero.name} — ${activeHero.skin}`}
          style={{ objectPosition: activeHero.desktopPos }}
          className="h-full w-full object-cover opacity-70 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090d] via-[#08090d]/85 to-[#08090d]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-[#08090d]/40" />
        <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#ffd31b]/10 blur-[120px]" />
      </div>

      {/* Mobile Precision Hero Artwork Banner (above copy so hero face & art never hide behind text) */}
      <div
        className="relative h-[220px] w-full overflow-hidden bg-[#08090d] sm:h-[280px] lg:hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeHero.image}
          alt={`${activeHero.name} — ${activeHero.skin}`}
          style={{ objectPosition: activeHero.mobilePos }}
          className="h-full w-full object-cover transition-all duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-[#08090d]/35 to-black/25" />

        {/* Mobile Hero Switcher Bar */}
        <div className="absolute inset-x-0 bottom-2 flex flex-col items-center gap-2 px-3">
          <button
            type="button"
            onClick={() => setGalleryOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-3 py-1 backdrop-blur-md"
          >
            <Sparkles className="h-3 w-3 text-[#ffd31b]" />
            <span className="font-display text-sm font-bold tracking-wide text-white">
              {activeHero.name}
            </span>
            <span className="h-3 w-[1.5px] -skew-x-12 bg-[#ffd31b]" />
            <span className="text-xs font-medium text-zinc-200">{activeHero.skin}</span>
            <Maximize2 className="h-3 w-3 text-zinc-400" />
          </button>

          <div className="flex items-center justify-center gap-2" role="group" aria-label="Pilih artwork hero">
            {HERO_ARTWORKS.map((hero, idx) => {
              const selected = idx === heroIdx;
              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-pressed={selected}
                  title={`${hero.name} — ${hero.skin}`}
                  className={`relative h-10 w-10 -skew-x-6 overflow-hidden rounded-lg border-2 transition ${
                    selected
                      ? "scale-105 border-[#ffd31b] shadow-md shadow-[#ffd31b]/30"
                      : "border-white/30 opacity-75"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={hero.image}
                    alt={hero.name}
                    style={{ objectPosition: hero.mobilePos }}
                    className="h-full w-full skew-x-6 scale-125 object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Hero Content */}
      <div className="mx-auto grid max-w-[1260px] items-end gap-6 px-3.5 pb-8 pt-2 sm:px-6 sm:pb-12 sm:pt-4 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-22">
        {/* Copy & Primary CTAs */}
        <div className="relative z-10 text-center lg:text-left">
          <div className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#ffd31b]/35 bg-[#ffd31b]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#ffd31b] sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span>Official Store Sejak {STORE_CONFIG.sinceYear}</span>
          </div>

          <h1 className="font-display mt-3 text-[2.35rem] font-extrabold leading-[0.94] tracking-tight text-white sm:mt-4 sm:text-6xl lg:text-[5.1rem]">
            <span className="skew-display block">JUAL BELI AKUN</span>
            <span className="skew-display block text-[#ffd31b]">&amp; JOKI MLBB</span>
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-[13px] leading-relaxed text-zinc-300 sm:mt-4 sm:text-base lg:mx-0 lg:max-w-xl lg:text-lg">
            Pusat jual beli akun Mobile Legends terpercaya sejak {STORE_CONFIG.sinceYear}. Tersedia
            akun <strong>All Kosong / Monsep</strong> &amp; layanan{" "}
            <strong>Joki Ranked 24 Jam</strong> bersama admin resmi{" "}
            <span className="whitespace-nowrap font-semibold text-white">
              {STORE_CONFIG.whatsappDisplay}
            </span>
            .
          </p>

          {/* Compact Trust Pills */}
          <div className="mt-3.5 flex flex-wrap justify-center gap-1.5 text-[10px] font-semibold text-zinc-200 sm:mt-5 sm:gap-2 sm:text-xs lg:justify-start">
            {["Aman & Bergaransi", "Nego / Harga Pas Jelas", "Anti Akun Clone"].map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 backdrop-blur-sm sm:gap-1.5 sm:px-3 sm:py-1.5"
              >
                <CheckCircle2 className="h-3 w-3 shrink-0 text-[#ffd31b] sm:h-3.5 sm:w-3.5" />
                {badge}
              </span>
            ))}
          </div>

          {/* Primary Action Buttons */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mx-auto sm:mt-7 sm:max-w-md lg:mx-0 lg:flex lg:max-w-none lg:flex-wrap lg:items-center lg:gap-3.5">
            <button
              type="button"
              onClick={() => onOpenTrade("buy")}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#ffd31b] px-3 py-2.5 text-xs font-extrabold uppercase tracking-wide text-[#08090d] shadow-xl shadow-[#ffd31b]/20 transition hover:-translate-y-0.5 hover:bg-[#ffe152] sm:min-h-[52px] sm:gap-2.5 sm:px-6 sm:py-3 sm:text-base"
            >
              <ShoppingBag className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
              <span>Jual / Beli Akun</span>
            </button>

            <a
              href="#joki"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-[#121319]/90 px-3 py-2.5 text-xs font-extrabold uppercase tracking-wide text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#ffd31b]/70 hover:text-[#ffd31b] sm:min-h-[52px] sm:gap-2.5 sm:px-6 sm:py-3 sm:text-base"
            >
              <Swords className="h-4 w-4 shrink-0 text-[#ffd31b] sm:h-5 sm:w-5" />
              <span>Order Joki</span>
            </a>
          </div>
        </div>

        {/* Desktop Hero Visual Switcher Card */}
        <div className="hidden flex-col items-end gap-3 lg:flex">
          <button
            type="button"
            onClick={() => setGalleryOpen(true)}
            className="group inline-flex items-center gap-3 rounded-xl border border-white/15 bg-[#0d0e14]/85 px-4 py-2.5 backdrop-blur-md transition hover:border-[#ffd31b]/60"
          >
            <Sparkles className="h-4 w-4 text-[#ffd31b]" />
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="font-display text-xl font-bold tracking-wide text-white">
                  {activeHero.name}
                </span>
                <span className="h-3.5 w-[2px] -skew-x-12 bg-[#ffd31b]" />
                <span className="text-sm font-medium text-zinc-200">{activeHero.skin}</span>
              </div>
              <p className="text-[11px] text-zinc-400">{activeHero.tag} • Klik untuk perbesar</p>
            </div>
            <Maximize2 className="ml-1 h-4 w-4 text-zinc-400 transition group-hover:text-[#ffd31b]" />
          </button>

          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Pilih artwork hero">
            {HERO_ARTWORKS.map((hero, idx) => {
              const selected = idx === heroIdx;
              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-pressed={selected}
                  title={`${hero.name} — ${hero.skin}`}
                  className={`relative h-16 w-16 -skew-x-6 overflow-hidden rounded-xl border-2 transition ${
                    selected
                      ? "scale-105 border-[#ffd31b] shadow-lg shadow-[#ffd31b]/25"
                      : "border-white/25 opacity-75 hover:border-white/70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={hero.image}
                    alt={hero.name}
                    style={{ objectPosition: hero.mobilePos }}
                    className="h-full w-full skew-x-6 scale-125 object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full Artwork Gallery Modal */}
      {galleryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGalleryOpen(false);
          }}
        >
          <div className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#101116]">
            <button
              type="button"
              onClick={() => setGalleryOpen(false)}
              aria-label="Tutup galeri"
              className="absolute right-2.5 top-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-black/70 text-white hover:bg-black sm:right-3 sm:top-3 sm:h-10 sm:w-10"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="aspect-video w-full bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeHero.image}
                alt={`${activeHero.name} — ${activeHero.skin}`}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 p-3.5 sm:px-6 sm:py-4">
              <div>
                <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                  {activeHero.name} <span className="text-[#ffd31b]">— {activeHero.skin}</span>
                </h3>
                <p className="text-xs text-zinc-400">
                  Ilustrasi contoh koleksi skin. Cek katalog akun atau tanya stok langsung ke admin.
                </p>
              </div>
              <a
                href={buildWaUrl(
                  `Halo Admin imannnxml, ada stok akun MLBB dengan skin ${activeHero.name} ${activeHero.skin}? Boleh minta detail dan harganya?`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ffd31b] px-4 py-2.5 text-sm font-bold text-[#08090d] hover:bg-[#ffe152] sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya Stok Skin Ini
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
