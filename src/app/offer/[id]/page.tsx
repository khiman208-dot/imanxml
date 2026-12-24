import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createAdminClient } from "@/lib/supabase/server";
import { fetchSiteContent } from "@/lib/data-queries";
import { buildWaUrl, formatIdr } from "@/lib/constants";
import type { SellOfferItem } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getOffer(id: string): Promise<SellOfferItem | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("sell_offers")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return data as SellOfferItem;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const offer = await getOffer(id);

  if (!offer) {
    return {
      title: "Penawaran Tidak Ditemukan",
    };
  }

  const label =
    offer.service_type === "jasa_posting" ? "Order Jasa Posting Akun ML" : "Tawaran Jual Akun MLBB";
  const priceText = offer.asking_price > 0 ? formatIdr(offer.asking_price) : "Nego / Konsultasi";
  const title = `${label} • ${offer.highest_rank || "MLBB"} (${offer.total_skins} Skin) — ${priceText}`;
  const description = [
    offer.bind_status ? `Penyerahan Data: ${offer.bind_status}` : null,
    offer.platform_status ? `Platform: ${offer.platform_status}` : null,
    offer.notes ? offer.notes : null,
    "Klik untuk melihat semua screenshot akun dalam kualitas jernih.",
  ]
    .filter(Boolean)
    .join(" | ");

  const firstImage = offer.images?.[0];
  const siteBase = (process.env.NEXT_PUBLIC_SITE_URL || "https://imanxml.store").replace(/\/$/, "");
  const pageUrl = `${siteBase}/offer/${id}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "IMANNNXML • imanxml.store",
      type: "website",
      images: firstImage
        ? [
            {
              url: firstImage,
              width: 1200,
              height: 675,
              alt: title,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: firstImage ? [firstImage] : [],
    },
  };
}

export default async function OfferPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [offer, siteContent] = await Promise.all([getOffer(id), fetchSiteContent()]);

  if (!offer) {
    notFound();
  }

  const isPosting = offer.service_type === "jasa_posting";
  const priceDisplay = offer.asking_price > 0 ? formatIdr(offer.asking_price) : "Belum ditentukan";

  return (
    <div className="min-h-screen bg-[#08090d] text-white">
      <Navbar siteContent={siteContent} />
      <main className="mx-auto max-w-[1000px] px-4 py-10 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-[#ffd31b]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda IMANNNXML
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 bg-[#12131a] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd31b]/30 bg-[#ffd31b]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#ffd31b]">
                <Sparkles className="h-3.5 w-3.5" />
                {isPosting ? "Jasa Posting Akun ML (10K)" : "Penawaran Jual Akun MLBB"}
              </span>
              <h1 className="font-display mt-3 text-3xl font-bold tracking-wide text-white sm:text-4xl">
                Kode Penawaran: <span className="text-[#ffd31b]">{offer.id.toUpperCase()}</span>
              </h1>
            </div>

            <a
              href={buildWaUrl(
                `Halo Admin imannnxml, menindaklanjuti penawaran ${offer.id.toUpperCase()} (${offer.highest_rank || "MLBB"}, ${offer.total_skins} skin, harga ${priceDisplay}).`,
                siteContent.whatsappIntl
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#ffd31b] px-5 py-3 text-sm font-bold text-[#08090d] transition hover:bg-[#ffe152]"
            >
              <MessageCircle className="h-4 w-4" />
              Lanjut Chat di WhatsApp
            </a>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-[#0b0c10] p-4">
              <p className="text-xs text-zinc-400">Rank Tertinggi</p>
              <p className="mt-1 font-bold text-white">{offer.highest_rank || "-"}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0b0c10] p-4">
              <p className="text-xs text-zinc-400">Total Skin</p>
              <p className="mt-1 font-bold text-white">{offer.total_skins} Skin</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0b0c10] p-4">
              <p className="text-xs text-zinc-400">Harga Diinginkan</p>
              <p className="mt-1 font-bold text-[#ffd31b]">{priceDisplay}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0b0c10] p-4">
              <p className="text-xs text-zinc-400">Proses Penyerahan Data</p>
              <p className="mt-1 font-bold text-white">{offer.bind_status || "-"}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0b0c10] p-4 sm:col-span-2 lg:col-span-4">
              <p className="text-xs text-zinc-400">Status Platform</p>
              <p className="mt-1 font-bold text-white">{offer.platform_status || "-"}</p>
            </div>
          </div>

          {offer.notes && (
            <div className="mt-5 rounded-xl border border-white/10 bg-[#0b0c10] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Catatan Penjual {offer.seller_name ? `(${offer.seller_name})` : ""}
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm text-zinc-200">{offer.notes}</p>
            </div>
          )}

          <div className="mt-7">
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
              Screenshot Akun ({offer.images?.length || 0} Foto)
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {(offer.images || []).map((src, idx) => (
                <a
                  key={src}
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group overflow-hidden rounded-xl border border-white/10 bg-[#0b0c10]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`Screenshot akun ${idx + 1}`}
                    className="h-auto w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                  />
                </a>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-400">
            <ShieldCheck className="h-4 w-4 text-[#ffd31b]" />
            <span>
              Jangan pernah membagikan password atau kode OTP di form publik. Transaksi resmi hanya
              melalui WhatsApp Admin {siteContent.whatsappDisplay}.
            </span>
          </div>
        </div>
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
