"use client";

import { useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  Tag,
  Lock,
  Sparkles,
} from "lucide-react";
import { buildWaUrl, formatIdr } from "@/lib/constants";
import type { AccountItem } from "@/lib/types";

interface AccountDetailModalProps {
  account: AccountItem | null;
  onClose: () => void;
}

export default function AccountDetailModal({ account, onClose }: AccountDetailModalProps) {
  const [imgIdx, setImgIdx] = useState(0);
  const [prevId, setPrevId] = useState<string | null>(null);

  if (!account) return null;

  if (account.id !== prevId) {
    setPrevId(account.id);
    setImgIdx(0);
  }

  const images =
    account.images && account.images.length > 0
      ? account.images
      : ["/images/heroes/hayabusa.webp"];

  const currentImg = images[imgIdx % images.length];

  const buyMessage = [
    `Halo Admin imannnxml, saya tertarik untuk BELI akun ini:`,
    `Kode Akun: ${account.code}`,
    `Judul: ${account.title}`,
    `Harga: ${formatIdr(account.price)} (${account.negotiable ? "Bisa Ditawar / Nego" : "Harga Pas / Nett"})`,
    `Apakah akun ini masih tersedia?`,
  ].join("\n");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#121319] shadow-2xl">
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#161820] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-[#ffd31b]/15 px-2.5 py-1 text-xs font-extrabold text-[#ffd31b]">
              {account.code}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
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
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail akun"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Image Carousel */}
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-white/10 bg-[#090a0e]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentImg}
                alt={account.title}
                className="h-full w-full object-contain"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Foto sebelumnya"
                    onClick={() => setImgIdx((i) => (i - 1 + images.length) % images.length)}
                    className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Foto berikutnya"
                    onClick={() => setImgIdx((i) => (i + 1) % images.length)}
                    className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {images.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setImgIdx(idx)}
                    className={`h-14 w-20 overflow-hidden rounded-lg border-2 transition ${
                      idx === imgIdx ? "border-[#ffd31b]" : "border-white/15 opacity-70 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Account Info */}
          <div className="flex flex-col">
            {/* Judul Post */}
            <h3 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
              {account.title}
            </h3>

            {/* Keterangan Bisa Ditawar atau Tidak — tepat di bawah judul, DI LUAR kolom deskripsi */}
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {account.negotiable ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                  <Tag className="h-3.5 w-3.5" />
                  Bisa Ditawar (Nego)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-500/40 bg-zinc-700/30 px-3 py-1 text-xs font-bold text-zinc-200">
                  <Lock className="h-3.5 w-3.5" />
                  Tidak Bisa Ditawar (Harga Pas / Nett)
                </span>
              )}
            </div>

            {/* Harga Akun */}
            <div className="mt-4 rounded-xl border border-[#ffd31b]/30 bg-[#ffd31b]/10 px-4 py-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Harga Akun
              </span>
              <p className="font-display text-3xl font-extrabold text-[#ffd31b]">
                {formatIdr(account.price)}
              </p>
            </div>

            {/* Quick Specs */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-white/10 bg-[#0b0c10] p-3">
                <span className="text-zinc-400">Rank</span>
                <p className="mt-0.5 font-bold text-white">{account.rank}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0b0c10] p-3">
                <span className="text-zinc-400">Total Skin</span>
                <p className="mt-0.5 font-bold text-white">{account.total_skins} Skin</p>
              </div>
              <div className="col-span-2 rounded-xl border border-white/10 bg-[#0b0c10] p-3">
                <span className="text-zinc-400">Status Bind / Keamanan</span>
                <p className="mt-0.5 font-bold text-white">{account.bind_status}</p>
              </div>
            </div>

            {/* Deskripsi / Detail Akun */}
            <div className="mt-4 rounded-xl border border-white/10 bg-[#0b0c10] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Deskripsi &amp; Detail Akun
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                {account.description || "Detail lengkap akun tersedia lewat chat admin."}
              </p>

              {(account.heroes?.length > 0 || account.skins?.length > 0) && (
                <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                  {account.heroes?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {account.heroes.map((h) => (
                        <span
                          key={h}
                          className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-zinc-200"
                        >
                          Hero: {h}
                        </span>
                      ))}
                    </div>
                  )}
                  {account.skins?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {account.skins.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 rounded-md border border-[#ffd31b]/30 bg-[#ffd31b]/10 px-2 py-0.5 text-[11px] font-semibold text-[#ffe885]"
                        >
                          <Sparkles className="h-3 w-3" />
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Buy Button */}
            <div className="mt-5">
              <a
                href={buildWaUrl(buyMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold uppercase tracking-wide transition ${
                  account.status === "sold"
                    ? "border border-white/20 bg-white/10 text-zinc-300 hover:bg-white/15"
                    : "bg-[#ffd31b] text-[#08090d] shadow-lg shadow-[#ffd31b]/20 hover:bg-[#ffe152]"
                }`}
              >
                <MessageCircle className="h-4 w-4" />
                {account.status === "sold" ? "Akun Terjual — Tanya Stok Serupa" : "Beli Akun Ini via WhatsApp"}
              </a>
              <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
                <ShieldCheck className="h-3.5 w-3.5 text-[#ffd31b]" />
                Transaksi resmi hanya lewat WhatsApp Admin 0858 1057 2020
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
