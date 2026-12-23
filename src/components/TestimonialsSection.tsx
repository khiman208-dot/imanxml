"use client";

import { useState } from "react";
import { X, ChevronLeft, ChevronRight, Quote, Maximize2 } from "lucide-react";
import type { TestimonialItem } from "@/lib/types";

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
}

export default function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const activeItem = activeIdx !== null ? testimonials[activeIdx] : null;

  return (
    <section id="testimoni" className="mx-auto max-w-[1260px] px-3.5 py-9 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-[#ffd31b] sm:text-xs">
            <span className="slashes" aria-hidden="true" />
            <span>Bukti Transaksi &amp; Ulasan Pembeli</span>
          </div>
          <h2 className="font-display mt-1.5 text-2xl font-extrabold text-white sm:text-4xl">
            <span className="skew-display">
              APA KATA <span className="text-[#ffd31b]">MEREKA</span>
            </span>
          </h2>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            Klik foto testimoni untuk memperbesar bukti transaksi dan ulasan pelanggan.
          </p>
        </div>
      </div>

      {testimonials.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-[#111218] p-7 text-center sm:p-10">
          <Quote className="mx-auto h-7 w-7 text-[#ffd31b]/70" />
          <p className="mt-2.5 text-sm font-bold text-white sm:text-base">
            Belum ada foto testimoni ditampilkan
          </p>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            Nantikan galeri bukti transaksi &amp; ulasan pelanggan terbaru dari imanxml.store.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {testimonials.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#121319] text-left transition hover:-translate-y-1 hover:border-[#ffd31b]/60"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#090a0e]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image_url}
                  alt={item.caption || `Testimoni ${item.customer_name || idx + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-black/65 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4 text-[#ffd31b]" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <span className="inline-block rounded-md bg-[#ffd31b] px-2 py-0.5 text-[10px] font-extrabold uppercase text-black">
                    {item.category || "Testimoni"}
                  </span>
                  {item.customer_name && (
                    <p className="mt-1 truncate text-sm font-bold text-white">
                      {item.customer_name}
                    </p>
                  )}
                  {item.caption && (
                    <p className="line-clamp-2 text-xs text-zinc-300">{item.caption}</p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Pop-up */}
      {activeItem && activeIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveIdx(null);
          }}
        >
          <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#121319] shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveIdx(null)}
              aria-label="Tutup pop-up testimoni"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/70 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex max-h-[72dvh] items-center justify-center bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeItem.image_url}
                alt={activeItem.caption || "Testimoni IMANNNXML"}
                className="max-h-[72dvh] w-auto max-w-full object-contain"
              />

              {testimonials.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Testimoni sebelumnya"
                    onClick={() =>
                      setActiveIdx((activeIdx - 1 + testimonials.length) % testimonials.length)
                    }
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Testimoni berikutnya"
                    onClick={() => setActiveIdx((activeIdx + 1) % testimonials.length)}
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-white/10 p-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#ffd31b] px-2.5 py-0.5 text-xs font-extrabold uppercase text-black">
                  {activeItem.category || "Testimoni"}
                </span>
                {activeItem.customer_name && (
                  <span className="font-bold text-white">{activeItem.customer_name}</span>
                )}
              </div>
              {activeItem.caption && (
                <p className="mt-2 text-sm text-zinc-300">{activeItem.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
