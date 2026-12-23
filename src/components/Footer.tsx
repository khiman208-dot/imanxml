"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, MessageCircle } from "lucide-react";
import { BrandMark } from "@/components/Navbar";
import { STORE_CONFIG, buildWaUrl } from "@/lib/constants";

export default function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(STORE_CONFIG.whatsappNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <footer className="mt-12 border-t border-white/10 bg-[#06070a] py-9 sm:mt-16 sm:py-12">
      <div className="mx-auto max-w-[1260px] px-3.5 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <Link
              href="/#beranda"
              className="inline-flex items-center gap-2 text-xl font-extrabold italic tracking-tight text-white"
            >
              <BrandMark className="h-7 w-9" />
              <span>
                IMANNN<span className="text-[#ffd31b]">XML</span>
              </span>
            </Link>
            <p className="mt-2 max-w-md text-sm text-zinc-400">
              Official Store Jual Beli Akun MLBB, Jasa Posting 10K, &amp; Joki Ranked terpercaya sejak{" "}
              {STORE_CONFIG.sinceYear}. Pastikan selalu verifikasi nomor admin asli.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* WhatsApp */}
            <div className="flex items-center overflow-hidden rounded-xl border border-white/15 bg-[#11131a]">
              <a
                href={buildWaUrl("Halo Admin imannnxml, saya mau tanya layanan MLBB.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white transition hover:text-[#ffd31b]"
              >
                <MessageCircle className="h-4 w-4 text-[#ffd31b]" />
                <span>WA: {STORE_CONFIG.whatsappDisplay}</span>
              </a>
              <button
                type="button"
                onClick={handleCopy}
                title="Salin nomor WhatsApp"
                className="border-l border-white/10 px-3 py-2.5 text-zinc-400 transition hover:bg-white/5 hover:text-[#ffd31b]"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>

            {/* Instagram */}
            <a
              href={STORE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#11131a] px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-[#ffd31b]/60 hover:text-[#ffd31b]"
            >
              <svg className="h-4 w-4 text-[#ffd31b]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              <span>Instagram {STORE_CONFIG.instagramHandle}</span>
            </a>

            {/* TikTok */}
            <a
              href={STORE_CONFIG.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#11131a] px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-[#ffd31b]/60 hover:text-[#ffd31b]"
            >
              <svg className="h-4 w-4 text-[#ffd31b]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07Z" />
              </svg>
              <span>TikTok {STORE_CONFIG.tiktokHandle}</span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} IMANNNXML Official Store. All rights reserved.</span>
          <span>
            Ilustrasi hero Mobile Legends: Bang Bang © MOONTON. IMANNNXML tidak berafiliasi dengan MOONTON.
          </span>
        </div>
      </div>
    </footer>
  );
}
