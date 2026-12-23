"use client";

import { useState, useRef } from "react";
import {
  X,
  Upload,
  Trash2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Loader2,
  CheckCircle2,
  Megaphone,
  ExternalLink,
} from "lucide-react";
import { STORE_CONFIG, buildWaUrl, formatIdr } from "@/lib/constants";
import { compressImageFile, formatBytes } from "@/lib/image-compress";

export type TradeTab = "buy" | "sell" | "posting";

interface StagedPhoto {
  id: string;
  previewUrl: string;
  file: File;
  originalBytes: number;
  compressedBytes: number;
}

interface TradeModalProps {
  open: boolean;
  initialTab?: TradeTab;
  onClose: () => void;
}

export default function TradeModal({
  open,
  initialTab = "buy",
  onClose,
}: TradeModalProps) {
  const [tab, setTab] = useState<TradeTab>(initialTab);
  const [prevInitial, setPrevInitial] = useState(initialTab);
  if (initialTab !== prevInitial) {
    setPrevInitial(initialTab);
    setTab(initialTab);
  }

  // Beli Akun state
  const [buyCategory, setBuyCategory] = useState("");
  const [buyBudget, setBuyBudget] = useState("");
  const [buyWant, setBuyWant] = useState("");

  // Jual Akun & Jasa Posting state
  const [sellerName, setSellerName] = useState("");
  const [highestRank, setHighestRank] = useState("");
  const [totalSkins, setTotalSkins] = useState("");
  const [bindStatus, setBindStatus] = useState("All Kosong / Monsep");
  const [askingPrice, setAskingPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [includeStory, setIncludeStory] = useState(false);

  const [photos, setPhotos] = useState<StagedPhoto[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [readyResult, setReadyResult] = useState<{ offerUrl: string; waUrl: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const formatNumericInput = (val: string) => {
    const digits = val.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "");
    if (!digits) return "";
    return new Intl.NumberFormat("id-ID").format(Number(digits));
  };

  const buyWaMessage = [
    "Halo Admin imannnxml, saya ingin membeli akun MLBB.",
    buyCategory ? `Tipe akun: ${buyCategory}` : null,
    buyBudget ? `Bujet maksimal: Rp${buyBudget}` : null,
    buyWant ? `Kriteria / Skin / Hero incaran: ${buyWant}` : null,
    "Boleh kirim pilihan akun yang tersedia beserta detail dan harganya?",
  ]
    .filter(Boolean)
    .join("\n");

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = "";
    if (!selected.length) return;

    const remaining = 5 - photos.length;
    if (remaining <= 0) {
      setErrorMsg("Maksimal 5 foto screenshot.");
      return;
    }

    setErrorMsg("");
    setCompressing(true);
    try {
      const nextPhotos: StagedPhoto[] = [];
      for (const file of selected.slice(0, remaining)) {
        // JPEG format ensures 100% WhatsApp og:image link preview compatibility
        const result = await compressImageFile(file, {
          maxWidth: 1280,
          maxHeight: 1280,
          quality: 0.85,
          mimeType: "image/jpeg",
        });
        nextPhotos.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          previewUrl: URL.createObjectURL(result.file),
          file: result.file,
          originalBytes: result.originalBytes,
          compressedBytes: result.compressedBytes,
        });
      }
      setPhotos((prev) => [...prev, ...nextPhotos]);
      setReadyResult(null);
    } catch {
      setErrorMsg("Gagal memproses gambar. Pastikan file berupa JPG, PNG, atau WebP.");
    } finally {
      setCompressing(false);
    }
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
    setReadyResult(null);
  };

  const handleSubmitOffer = async (mode: "jual_akun" | "jasa_posting") => {
    setErrorMsg("");
    setReadyResult(null);

    if (photos.length === 0) {
      // Allow text-only fallback if user genuinely doesn't upload photos, OR prompt them clearly
      if (mode === "jual_akun") {
        setErrorMsg(
          "Unggah minimal 1 foto screenshot akun supaya link preview gambarnya otomatis ikut terkirim ke WhatsApp admin."
        );
        return;
      }
    }

    setSubmitting(true);
    // Open blank window synchronously to prevent browser popup blockers when async upload finishes
    const waWindow = window.open("about:blank", "_blank");

    try {
      let offerUrl = "";
      if (photos.length > 0) {
        const fd = new FormData();
        fd.append("service_type", mode);
        fd.append("seller_name", sellerName);
        fd.append("highest_rank", highestRank);
        fd.append("total_skins", totalSkins.replace(/[^\d]/g, "") || "0");
        fd.append("asking_price", askingPrice.replace(/[^\d]/g, "") || "0");
        fd.append("bind_status", bindStatus);
        fd.append("notes", notes);
        for (const p of photos) {
          fd.append("files", p.file);
        }

        const res = await fetch("/api/sell-offers", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Gagal mengunggah foto penawaran.");
        }
        offerUrl = json.offerUrl;
      }

      const postingTotal =
        STORE_CONFIG.jasaPostingPrice +
        (includeStory ? STORE_CONFIG.jasaPostingStoryExtra : 0);

      const lines =
        mode === "jasa_posting"
          ? [
              "Halo Admin imannnxml, saya mau order JASA POSTING AKUN MLBB.",
              `Paket: Share Posting (${formatIdr(STORE_CONFIG.jasaPostingPrice)})${
                includeStory ? ` + Include Story (${formatIdr(STORE_CONFIG.jasaPostingStoryExtra)})` : ""
              } = ${formatIdr(postingTotal)}`,
              sellerName ? `Nama/IG: ${sellerName}` : null,
              highestRank ? `Rank tertinggi: ${highestRank}` : null,
              totalSkins ? `Jumlah skin: ${totalSkins}` : null,
              askingPrice ? `Harga jual akun: Rp${askingPrice}` : null,
              bindStatus ? `Status bind: ${bindStatus}` : null,
              notes ? `Catatan: ${notes}` : null,
              offerUrl ? `Preview Foto Akun: ${offerUrl}` : null,
            ]
          : [
              "Halo Admin imannnxml, saya ingin MENJUAL AKUN MLBB saya.",
              sellerName ? `Nama: ${sellerName}` : null,
              highestRank ? `Rank tertinggi: ${highestRank}` : null,
              totalSkins ? `Jumlah skin: ${totalSkins}` : null,
              bindStatus ? `Status bind: ${bindStatus}` : null,
              askingPrice ? `Harga yang diinginkan: Rp${askingPrice}` : null,
              notes ? `Keterangan tambahan: ${notes}` : null,
              offerUrl ? `Preview Foto Akun (klik untuk galeri HD): ${offerUrl}` : null,
              "Mohon bantu cek taksiran harga & prosesnya ya min.",
            ];

      const waUrl = buildWaUrl(lines.filter(Boolean).join("\n"));
      setReadyResult({ offerUrl, waUrl });

      if (waWindow) {
        waWindow.location.href = waUrl;
      } else {
        window.location.href = waUrl;
      }
    } catch (err) {
      if (waWindow) waWindow.close();
      setErrorMsg(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[#121319] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#171820] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ffd31b]/30 bg-[#ffd31b]/10 text-[#ffd31b]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Jual / Beli Akun MLBB</h2>
              <p className="text-xs text-zinc-400">Admin WhatsApp Resmi: {STORE_CONFIG.whatsappDisplay}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {/* Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#090a0e] p-1">
            <button
              type="button"
              onClick={() => {
                setTab("buy");
                setErrorMsg("");
              }}
              className={`rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
                tab === "buy" ? "bg-[#232530] text-[#ffd31b]" : "text-zinc-400 hover:text-white"
              }`}
            >
              Beli Akun
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("sell");
                setErrorMsg("");
              }}
              className={`rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
                tab === "sell" ? "bg-[#232530] text-[#ffd31b]" : "text-zinc-400 hover:text-white"
              }`}
            >
              Jual Akun (+Foto)
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("posting");
                setErrorMsg("");
              }}
              className={`rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
                tab === "posting" ? "bg-[#232530] text-[#ffd31b]" : "text-zinc-400 hover:text-white"
              }`}
            >
              Jasa Posting 10K
            </button>
          </div>

          {tab === "buy" && (
            <div className="mt-5 space-y-4">
              <p className="text-sm text-zinc-300">
                Cari stok akun sesuai bujet dan skin incaranmu, atau langsung konsultasi dengan admin.
              </p>

              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                Tipe Akun
                <select
                  value={buyCategory}
                  onChange={(e) => setBuyCategory(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                >
                  <option value="">Semua tipe akun</option>
                  <option value="Kolektor">Akun Kolektor (Legend / Collector / Collab)</option>
                  <option value="High Rank">Akun High Rank (Mythic / Honor / Glory / Immortal)</option>
                  <option value="Starter">Akun Starter / Smurf</option>
                </select>
              </label>

              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                Bujet Maksimal (Rp)
                <input
                  type="text"
                  inputMode="numeric"
                  value={buyBudget}
                  onChange={(e) => setBuyBudget(formatNumericInput(e.target.value))}
                  placeholder="Contoh: 500.000"
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                />
              </label>

              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                Hero, Skin, atau Rank Incaran
                <input
                  type="text"
                  value={buyWant}
                  onChange={(e) => setBuyWant(e.target.value)}
                  placeholder="Contoh: Hayabusa Shura, Fanny Aspirants, All Kosong"
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                />
              </label>

              <a
                href={buildWaUrl(buyWaMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#ffd31b] py-3.5 text-sm font-bold text-[#08090d] transition hover:bg-[#ffe152]"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya Stok di WhatsApp
              </a>
            </div>
          )}

          {(tab === "sell" || tab === "posting") && (
            <div className="mt-5 space-y-4">
              {tab === "posting" ? (
                <div className="rounded-xl border border-[#ffd31b]/30 bg-[#ffd31b]/10 p-3.5 text-xs text-zinc-200">
                  <div className="flex items-center gap-2 font-bold text-[#ffd31b]">
                    <Megaphone className="h-4 w-4" />
                    Jasa Posting Akun MLBB — Rp10.000
                  </div>
                  <p className="mt-1 text-zinc-300">
                    Akunmu diposting ke sosmed resmi <strong>@aku.imannnn</strong> &amp; Story
                    WhatsApp agar cepat laku. Tambah Rp5.000 jika ingin repost Story akun lama.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
                  <strong>Auto Preview Gambar di WhatsApp:</strong> Unggah screenshot akunmu di
                  bawah. Saat dikirim, sistem membuat tautan preview bergambar (Open Graph) yang
                  langsung diteruskan ke WhatsApp Admin.
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Nama / Username (Opsional)
                  <input
                    type="text"
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    placeholder="Contoh: Raka / @raka"
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  />
                </label>

                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Rank Tertinggi
                  <input
                    type="text"
                    value={highestRank}
                    onChange={(e) => setHighestRank(e.target.value)}
                    placeholder="Contoh: Glory 65 Bintang"
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Jumlah Skin
                  <input
                    type="text"
                    inputMode="numeric"
                    value={totalSkins}
                    onChange={(e) => setTotalSkins(e.target.value.replace(/[^\d]/g, ""))}
                    placeholder="Contoh: 210"
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  />
                </label>

                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Harga yang Diinginkan (Rp)
                  <input
                    type="text"
                    inputMode="numeric"
                    value={askingPrice}
                    onChange={(e) => setAskingPrice(formatNumericInput(e.target.value))}
                    placeholder="Contoh: 850.000"
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  />
                </label>
              </div>

              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                Status Bind Akun
                <select
                  value={bindStatus}
                  onChange={(e) => setBindStatus(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                >
                  <option value="All Kosong / Monsep">All Kosong / Monsep (Original Server)</option>
                  <option value="Take SGmail Fresh">Take SGmail Fresh</option>
                  <option value="Lengket / Ada Minus Bind">Lengket / Ada Minus Bind (Jelaskan di catatan)</option>
                </select>
              </label>

              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                Detail Skin / Catatan Tambahan
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Ada Collector Ling, Legend Lunox, minus tidak ada."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0a0b0f] p-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                />
              </label>

              {tab === "posting" && (
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#0a0b0f] p-3 text-xs text-zinc-200">
                  <input
                    type="checkbox"
                    checked={includeStory}
                    onChange={(e) => setIncludeStory(e.target.checked)}
                    className="h-4 w-4 accent-[#ffd31b]"
                  />
                  <span>
                    Tambah <strong>Include Story (+Rp5.000)</strong> untuk repost akun yang sudah pernah diposting
                  </span>
                </label>
              )}

              {/* Photo Upload Zone */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-300">
                  <span>Upload Screenshot Akun (Maks 5 Foto)</span>
                  <span className="font-normal text-zinc-400">{photos.length}/5 foto</span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handlePhotoPick}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={compressing || photos.length >= 5}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/25 bg-[#0a0b0f] px-4 py-5 text-center transition hover:border-[#ffd31b]/70 disabled:opacity-50"
                >
                  {compressing ? (
                    <Loader2 className="h-6 w-6 animate-spin text-[#ffd31b]" />
                  ) : (
                    <Upload className="h-6 w-6 text-[#ffd31b]" />
                  )}
                  <span className="text-sm font-semibold text-white">
                    {compressing ? "Mengompres gambar..." : "Pilih / Upload Screenshot Profil & Skin"}
                  </span>
                  <span className="text-xs text-zinc-400">
                    Otomatis dikompres jernih agar ringan &amp; muncul sebagai preview di WhatsApp
                  </span>
                </button>

                {photos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                    {photos.map((p, idx) => (
                      <div
                        key={p.id}
                        className="group relative overflow-hidden rounded-lg border border-white/15 bg-[#0a0b0f]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.previewUrl}
                          alt={`Preview ${idx + 1}`}
                          className="aspect-square w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(p.id)}
                          className="absolute right-1 top-1 rounded-md bg-black/75 p-1 text-red-400 transition hover:bg-red-600 hover:text-white"
                          title="Hapus foto"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <div className="bg-black/75 px-1.5 py-0.5 text-[10px] text-zinc-300">
                          {formatBytes(p.compressedBytes)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {errorMsg && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                  {errorMsg}
                </p>
              )}

              {readyResult && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
                  <div className="flex items-center gap-2 font-bold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    Link Preview Foto Siap &amp; Diteruskan ke WhatsApp!
                  </div>
                  {readyResult.offerUrl && (
                    <a
                      href={readyResult.offerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 underline"
                    >
                      Lihat halaman preview: {readyResult.offerUrl}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <a
                    href={readyResult.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-2 font-bold text-black hover:bg-emerald-400"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Buka WhatsApp Sekarang (Jika Belum Terbuka)
                  </a>
                </div>
              )}

              <button
                type="button"
                disabled={submitting || compressing}
                onClick={() => handleSubmitOffer(tab === "posting" ? "jasa_posting" : "jual_akun")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ffd31b] py-3.5 text-sm font-bold text-[#08090d] transition hover:bg-[#ffe152] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyiapkan Preview Foto &amp; Membuka WhatsApp...
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-4 w-4" />
                    {tab === "posting"
                      ? `Order Jasa Posting (${formatIdr(
                          STORE_CONFIG.jasaPostingPrice +
                            (includeStory ? STORE_CONFIG.jasaPostingStoryExtra : 0)
                        )}) ke WhatsApp`
                      : "Kirim Penawaran & Preview Foto ke WhatsApp"}
                  </>
                )}
              </button>
            </div>
          )}

          <div className="mt-5 flex items-center justify-center gap-2 border-t border-white/10 pt-4 text-xs text-zinc-400">
            <ShieldCheck className="h-4 w-4 text-[#ffd31b]" />
            <span>Jangan bagikan email login, password, atau kode OTP di form.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
