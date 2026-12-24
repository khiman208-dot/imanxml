"use client";

import {
  ShoppingBag,
  Swords,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { DEFAULT_SITE_CONTENT } from "@/lib/constants";
import type { SiteContentConfig } from "@/lib/types";
import type { TradeTab } from "@/components/TradeModal";

interface HeroSectionProps {
  onOpenTrade: (tab: TradeTab) => void;
  siteContent?: SiteContentConfig;
}

export default function HeroSection({
  onOpenTrade,
  siteContent = DEFAULT_SITE_CONTENT,
}: HeroSectionProps) {
  return (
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
          style={{ objectPosition: "72% 24%" }}
          className="h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090d] via-[#08090d]/88 to-[#08090d]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-[#08090d]/45" />
        <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#ffd31b]/10 blur-[120px]" />
      </div>

      {/* Mobile Static Hayabusa — Shura Top Banner */}
      <div className="relative h-[190px] w-full overflow-hidden bg-[#08090d] sm:h-[245px] lg:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/heroes/hayabusa.webp"
          alt="Hayabusa — Shura"
          style={{ objectPosition: "46% 32%" }}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-[#08090d]/35 to-black/25" />
      </div>

      {/* Main Hero Content */}
      <div className="mx-auto max-w-[1260px] px-3.5 pb-8 pt-1 sm:px-6 sm:pb-12 sm:pt-3 lg:px-8 lg:py-22">
        <div className="relative z-10 max-w-2xl text-center lg:text-left">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#ffd31b]/35 bg-[#ffd31b]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#ffd31b] sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="break-words">{siteContent.heroBadge}</span>
          </div>

          <h1 className="font-display mt-3 break-words text-[2.35rem] font-extrabold leading-[0.94] tracking-tight text-white sm:mt-4 sm:text-6xl lg:text-[5rem]">
            <span className="skew-display block">{siteContent.heroTitleLine1}</span>
            {siteContent.heroTitleLine2 && (
              <span className="skew-display block text-[#ffd31b]">{siteContent.heroTitleLine2}</span>
            )}
          </h1>

          <p className="mx-auto mt-3 max-w-lg break-words text-[13px] leading-relaxed text-zinc-300 sm:mt-4 sm:text-base lg:mx-0 lg:max-w-xl lg:text-lg">
            {siteContent.heroDescription}
          </p>

          {/* Compact Trust Pills */}
          {siteContent.heroTrustPills.length > 0 && (
            <div className="mt-3.5 flex flex-wrap justify-center gap-1.5 text-[10px] font-semibold text-zinc-200 sm:mt-5 sm:gap-2 sm:text-xs lg:justify-start">
              {siteContent.heroTrustPills.map((badge, i) => (
                <span
                  key={`${badge}-${i}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 backdrop-blur-sm sm:gap-1.5 sm:px-3 sm:py-1.5"
                >
                  <CheckCircle2 className="h-3 w-3 shrink-0 text-[#ffd31b] sm:h-3.5 sm:w-3.5" />
                  <span>{badge}</span>
                </span>
              ))}
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mx-auto sm:mt-7 sm:max-w-md lg:mx-0 lg:flex lg:max-w-none lg:flex-wrap lg:items-center lg:gap-3.5">
            <button
              type="button"
              onClick={() => onOpenTrade("buy")}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#ffd31b] px-3 py-2.5 text-center text-xs font-extrabold uppercase leading-tight tracking-wide text-[#08090d] shadow-xl shadow-[#ffd31b]/20 transition hover:-translate-y-0.5 hover:bg-[#ffe152] sm:min-h-[52px] sm:gap-2.5 sm:px-6 sm:py-3 sm:text-base"
            >
              <ShoppingBag className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
              <span>{siteContent.heroPrimaryCta}</span>
            </button>

            <a
              href="#joki"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-[#121319]/90 px-3 py-2.5 text-center text-xs font-extrabold uppercase leading-tight tracking-wide text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#ffd31b]/70 hover:text-[#ffd31b] sm:min-h-[52px] sm:gap-2.5 sm:px-6 sm:py-3 sm:text-base"
            >
              <Swords className="h-4 w-4 shrink-0 text-[#ffd31b] sm:h-5 sm:w-5" />
              <span>{siteContent.heroSecondaryCta}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
