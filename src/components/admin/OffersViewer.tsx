"use client";

import { ExternalLink, MessageCircle, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { buildWaUrl, formatIdr } from "@/lib/constants";
import type { SellOfferItem } from "@/lib/types";

interface OffersViewerProps {
  offers: SellOfferItem[];
  onRefresh: () => Promise<void>;
}

export default function OffersViewer({ offers, onRefresh }: OffersViewerProps) {
  const supabase = createClient();

  const remove = async (id: string) => {
    if (!confirm("Hapus riwayat penawaran ini?")) return;
    await supabase.from("sell_offers").delete().eq("id", id);
    await onRefresh();
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Penawaran Jual Akun &amp; Jasa Posting Masuk
        </h2>
        <p className="text-xs text-zinc-400">
          Riwayat unggahan foto customer yang dikirim dengan link preview WhatsApp.
        </p>
      </div>

      {offers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#121319] p-10 text-center text-sm text-zinc-400">
          Belum ada penawaran masuk dari form Jual Akun / Jasa Posting.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="rounded-2xl border border-white/10 bg-[#121319] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-[#ffd31b]/15 px-2 py-0.5 text-xs font-bold text-[#ffd31b]">
                  {offer.id.toUpperCase()} •{" "}
                  {offer.service_type === "jasa_posting" ? "Jasa Posting 10K" : "Jual Akun"}
                </span>
                <span className="text-xs text-zinc-400">
                  {new Date(offer.created_at).toLocaleDateString("id-ID")}
                </span>
              </div>

              <p className="mt-2 font-bold text-white">
                {offer.highest_rank || "MLBB"} • {offer.total_skins} Skin •{" "}
                <span className="text-[#ffd31b]">
                  {offer.asking_price > 0 ? formatIdr(offer.asking_price) : "Nego"}
                </span>
              </p>
              <p className="text-xs text-zinc-400">
                {offer.seller_name ? `${offer.seller_name} • ` : ""}
                {offer.bind_status}
                {offer.platform_status ? ` • ${offer.platform_status}` : ""}
              </p>

              {offer.images?.length > 0 && (
                <div className="mt-3 flex gap-2 overflow-x-auto">
                  {offer.images.map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={i}
                      src={src}
                      alt=""
                      className="h-16 w-24 shrink-0 rounded-lg border border-white/10 object-cover"
                    />
                  ))}
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`/offer/${offer.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white hover:text-[#ffd31b]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Buka Preview
                </a>
                <a
                  href={buildWaUrl(
                    `Menindaklanjuti penawaran ${offer.id.toUpperCase()} (${offer.highest_rank}, ${offer.total_skins} skin).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#ffd31b] px-3 py-1.5 text-xs font-bold text-black"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => remove(offer.id)}
                  className="ml-auto rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
