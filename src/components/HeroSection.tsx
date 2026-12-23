"use client";

import { useState } from "react";
import {
  ShoppingBag,
  Swords,
  ShieldCheck,
  Sparkles,
  Megaphone,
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

  const activeHero = HERO_ARTWORKS[heroIdx];

  return (
    <section
      id="beranda"
      className="relative isolate overflow-hidden border-b border-white/10 bg-[#07080c]"
    >
      {/* Dynamic Hero Artwork Layer */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeHero.image}
          alt={`${activeHero.name} — ${activeHero.skin}`}
          className="h-full w-full object-cover object-[72%_20%] opacity-65 transition-all duration-700 lg:object-[78%_20%]"
        />
        {/* Esports Dark + Gold Vignette Gradients */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090d] via-[#08090d]/90 to-[#08090d]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-[#08090d]/40" />
        {/* Subtle Diagonal Gold Glow */}
        <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#ffd31b]/10 blur-[120px]" />
        <div className="absolute right-10 top-1/4 h-72 w-72 rounded-full bg-red-600/10 blur-[110px]" />
      </div>

      <div className="mx-auto grid max-w-[1260px] items-end gap-6 px-3.5 py-9 sm:gap-10 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-22">
        {/* Copy & Primary CTAs */}
        <div className="relative z-10">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#ffd31b]/35 bg-[#ffd31b]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#ffd31b] sm:px-3.5 sm:py-1.5 sm:text-xs">
            <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Official Store Sejak {STORE_CONFIG.sinceYear} • Aman &amp; Bergaransi</span>
          </div>

          <h1 className="font-display mt-3.5 text-4xl font-extrabold leading-[0.94] tracking-tight text-white sm:mt-5 sm:text-6xl lg:text-[5.1rem]">
            <span className="skew-display block">JUAL BELI AKUN</span>
            <span className="skew-display block text-[#ffd31b]">&amp; JOKI MLBB</span>
          </h1>

          <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-zinc-300 sm:mt-5 sm:text-lg">
            Pusat jual beli akun Mobile Legends terpercaya sejak {STORE_CONFIG.sinceYear}. Tersedia
            akun <strong>All Kosong / Monsep</strong>, <strong>Jasa Posting 10K</strong>, hingga{" "}
            <strong>Joki Ranked 24 Jam</strong> bersama admin resmi{" "}
            <span className="font-semibold text-white">{STORE_CONFIG.whatsappDisplay}</span>.
          </p>

          {/* Trust Pills */}
          <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] font-semibold text-zinc-200 sm:mt-5 sm:gap-2.5 sm:text-xs">
            {["Terpercaya & Bergaransi", "Nego / Harga Pas Jelas", "Jasa Posting 10K", "Anti Akun Clone"].map(
              (badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 backdrop-blur-sm sm:gap-1.5 sm:px-3 sm:py-1.5"
                >
                  <CheckCircle2 className="h-3 w-3 text-[#ffd31b] sm:h-3.5 sm:w-3.5" />
                  {badge}
                </span>
              )
            )}
          </div>

          {/* Primary Action Buttons */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
            <button
              type="button"
              onClick={() => onOpenTrade("buy")}
              className="col-span-2 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#ffd31b] px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-[#08090d] shadow-xl shadow-[#ffd31b]/20 transition hover:-translate-y-0.5 hover:bg-[#ffe152] sm:min-h-[52px] sm:px-6 sm:py-3 sm:text-base"
            >
              <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
              Jual / Beli Akun
            </button>

            <a
              href="#joki"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-[#121319]/85 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#ffd31b]/70 hover:text-[#ffd31b] sm:min-h-[52px] sm:px-6 sm:py-3 sm:text-base"
            >
              <Swords className="h-4 w-4 text-[#ffd31b] sm:h-5 sm:w-5" />
              Order Joki
            </a>

            <button
              type="button"
              onClick={() => onOpenTrade("posting")}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-500/40 bg-red-600/15 px-3.5 py-2.5 text-xs font-bold text-red-100 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-red-400 hover:bg-red-600/25 sm:min-h-[52px] sm:px-5 sm:py-3 sm:text-sm"
            >
              <Megaphone className="h-4 w-4 text-[#ffd31b]" />
              Jasa Posting 10K
            </button>
          </div>
        </div>

        {/* Hero Visual Switcher Card */}
        <div className="flex flex-col items-start gap-3 lg:items-end">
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
                  className={`relative h-14 w-14 -skew-x-6 overflow-hidden rounded-xl border-2 transition sm:h-16 sm:w-16 ${
                    selected
                      ? "scale-105 border-[#ffd31b] shadow-lg shadow-[#ffd31b]/25"
                      : "border-white/25 opacity-75 hover:border-white/70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={hero.image}
                    alt={hero.name}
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGalleryOpen(false);
          }}
        >
          <div className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#101116]">
            <button
              type="button"
              onClick={() => setGalleryOpen(false)}
              aria-label="Tutup galeri"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/70 text-white hover:bg-black"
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

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 p-4 sm:px-6">
              <div>
                <h3 className="font-display text-2xl font-bold text-white">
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
                className="inline-flex items-center gap-2 rounded-xl bg-[#ffd31b] px-4 py-2.5 text-sm font-bold text-[#08090d] hover:bg-[#ffe152]"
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
