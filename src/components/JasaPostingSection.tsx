"use client";

import { Megaphone, ShieldCheck, CheckCircle2, ArrowUpRight, Wallet } from "lucide-react";
import { REKBER_FEES, STORE_CONFIG, buildWaUrl, formatIdr } from "@/lib/constants";
import type { TradeTab } from "@/components/TradeModal";

interface JasaPostingSectionProps {
  onOpenTrade: (tab: TradeTab) => void;
}

export default function JasaPostingSection({ onOpenTrade }: JasaPostingSectionProps) {
  return (
    <section className="mx-auto max-w-[1260px] px-3.5 py-5 sm:px-6 sm:py-6 lg:px-8">
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Jasa Posting 10K Card */}
        <div className="relative overflow-hidden rounded-2xl border border-[#ffd31b]/30 bg-gradient-to-br from-[#1b1214] via-[#121319] to-[#11131b] p-5 sm:p-8">
          <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-[#ffd31b]/10 blur-3xl" />

          <div className="inline-flex items-center gap-2 rounded-full border border-[#ffd31b]/40 bg-[#ffd31b]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#ffd31b]">
            <Megaphone className="h-3.5 w-3.5" />
            Jasa Posting Akun MLBB
          </div>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              <span className="skew-display">Share Posting Resmi</span>
            </h2>
            <span className="font-display text-3xl font-extrabold text-[#ffd31b] sm:text-4xl">
              {formatIdr(STORE_CONFIG.jasaPostingPrice)}
            </span>
          </div>

          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-300">
            Cocok untuk kamu yang ingin akun dagangannya cepat laku, anti ribet, dan menjangkau
            lebih banyak pembeli di jaringan sosmed resmi <strong>{STORE_CONFIG.instagramHandle}</strong>{" "}
            &amp; Story WhatsApp.
          </p>

          <div className="mt-5 grid gap-2.5 text-xs font-semibold text-zinc-200 sm:grid-cols-2">
            {[
              "Share Posting di Official Sosmed @aku.imannnn",
              "Upload Story WhatsApp Admin Resmi",
              "Include Story Repost (+Rp5.000 untuk akun lama)",
              "Jangkauan Luas & Lebih Praktis Anti Ribet",
            ].map((point) => (
              <div
                key={point}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2.5"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#ffd31b]" />
                <span>{point}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onOpenTrade("posting")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ffd31b] px-5 py-3 text-sm font-extrabold text-[#08090d] transition hover:bg-[#ffe152]"
            >
              <Megaphone className="h-4 w-4" />
              Order Jasa Posting 10K
            </button>
            <a
              href={buildWaUrl(
                "Halo Admin imannnxml, saya mau tanya tentang Jasa Posting Akun MLBB (Rp10.000)."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-bold text-white transition hover:border-[#ffd31b]/50 hover:text-[#ffd31b]"
            >
              Tanya Admin
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Pricelist Fee Admin Rekber */}
        <div className="rounded-2xl border border-white/10 bg-[#121319] p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ffd31b]">
              <Wallet className="h-4 w-4" />
              Pricelist Fee Admin Rekber / Midman
            </div>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-1.5 text-xs text-zinc-400">
            Transaksi lebih aman pakai jasa rekber resmi IMANNNXML (WA {STORE_CONFIG.whatsappDisplay}).
          </p>

          <div className="mt-4 grid grid-cols-2 gap-1.5 text-xs">
            {REKBER_FEES.map((row) => (
              <div
                key={row.range}
                className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b0c10] px-2.5 py-1.5"
              >
                <span className="text-zinc-300">{row.range}</span>
                <span className="font-bold text-[#ffd31b]">{row.fee}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
