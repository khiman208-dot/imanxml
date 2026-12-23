"use client";

import { useState } from "react";
import {
  ShoppingBag,
  Swords,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { STORE_CONFIG, formatIdr } from "@/lib/constants";
import type { AccountItem, ShowcaseConfig } from "@/lib/types";
import type { TradeTab } from "@/components/TradeModal";
import AccountDetailModal from "@/components/AccountDetailModal";

interface HeroSectionProps {
  accounts: AccountItem[];
  showcaseConfig: ShowcaseConfig;
  onOpenTrade: (tab: TradeTab) => void;
}

export default function HeroSection({
  accounts,
  showcaseConfig,
  onOpenTrade,
}: HeroSectionProps) {
  const [selectedShowcase, setSelectedShowcase] = useState<AccountItem | null>(null);

  const availableAccounts = accounts.filter((acc) => acc.status === "available");
  const showcaseItems = showcaseConfig.enabled
    ? availableAccounts.slice(0, Math.max(1, showcaseConfig.limit))
    : [];

  return (
    <>
    <section
      id="beranda"
      className="relative isolate overflow-hidden border-b border-white/10 bg-[#08090d]"
    >
      {/* Desktop Static Hayabusa — Shura Visual */}
      <div className="pointer-events-none absolute inset-0 -z-10 hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/heroes/hayabusa.webp"
          alt="Hayabusa — Shura"
          style={{ objectPosition: "70% 25%" }}
          className="h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090d] via-[#08090d]/85 to-[#08090d]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-[#08090d]/40" />
        <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#ffd31b]/10 blur-[120px]" />
      </div>

      {/* Mobile Static Hayabusa — Shura Banner + Account Showcase */}
      <div className="relative h-[220px] w-full overflow-hidden bg-[#08090d] sm:h-[270px] lg:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/heroes/hayabusa.webp"
          alt="Hayabusa — Shura"
          style={{ objectPosition: "44% 34%" }}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-[#08090d]/40 to-black/25" />

        {showcaseItems.length > 0 && (
          <div className="absolute inset-x-0 bottom-2 flex flex-col items-center gap-1.5 px-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#ffd31b]" />
              <span>Showcase Akun Ready ({showcaseItems.length})</span>
            </div>

            <div
              className="flex flex-wrap items-center justify-center gap-1.5"
              role="group"
              aria-label="Showcase akun tersedia"
            >
              {showcaseItems.map((acc) => {
                const thumb = acc.images?.[0] || "/images/heroes/hayabusa.webp";
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setSelectedShowcase(acc)}
                    title={`${acc.code} • ${acc.title} (${formatIdr(acc.price)})`}
                    className="group relative h-11 w-11 -skew-x-6 overflow-hidden rounded-lg border-2 border-[#ffd31b]/70 bg-[#0d0e14] shadow-md transition hover:scale-105 hover:border-[#ffd31b]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumb}
                      alt={acc.title}
                      className="h-full w-full skew-x-6 scale-110 object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-black/80 text-center text-[8px] font-extrabold text-[#ffd31b]">
                      {acc.code}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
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

        {/* Desktop Account Showcase Strip */}
        {showcaseItems.length > 0 && (
          <div className="hidden flex-col items-end gap-3 lg:flex">
            <div className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#0d0e14]/85 px-4 py-2 backdrop-blur-md">
              <Sparkles className="h-4 w-4 text-[#ffd31b]" />
              <div className="text-left">
                <p className="font-display text-lg font-bold tracking-wide text-white">
                  Showcase <span className="text-[#ffd31b]">Akun Ready</span>
                </p>
                <p className="text-[11px] text-zinc-400">
                  Klik foto akun untuk lihat harga, spesifikasi &amp; tanya stok
                </p>
              </div>
            </div>

            <div
              className="flex flex-wrap justify-end gap-2.5"
              role="group"
              aria-label="Showcase akun tersedia"
            >
              {showcaseItems.map((acc) => {
                const thumb = acc.images?.[0] || "/images/heroes/hayabusa.webp";
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setSelectedShowcase(acc)}
                    title={`${acc.code} — ${acc.title} (${formatIdr(acc.price)})`}
                    className="group relative h-16 w-16 -skew-x-6 overflow-hidden rounded-xl border-2 border-white/30 bg-[#0d0e14] shadow-lg transition hover:-translate-y-1 hover:border-[#ffd31b] hover:shadow-[#ffd31b]/25"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumb}
                      alt={acc.title}
                      className="h-full w-full skew-x-6 scale-110 object-cover transition duration-300 group-hover:scale-125"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-black/80 py-0.5 text-center text-[9px] font-extrabold text-[#ffd31b]">
                      {acc.code}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>

    {/* Account Showcase Detail Pop-up (outside #beranda isolate stacking context) */}
    <AccountDetailModal
      account={selectedShowcase}
      onClose={() => setSelectedShowcase(null)}
    />
    </>
  );
}
