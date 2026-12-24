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
  ExternalLink,
} from "lucide-react";
import { STORE_CONFIG, buildWaUrl } from "@/lib/constants";
import { compressImageFile, formatBytes } from "@/lib/image-compress";

export type TradeTab = "buy" | "sell";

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
  whatsappIntl?: string;
  whatsappDisplay?: string;
  onClose: () => void;
}

export default function TradeModal({
  open,
  initialTab = "buy",
  whatsappIntl = STORE_CONFIG.whatsappIntl,
  whatsappDisplay = STORE_CONFIG.whatsappDisplay,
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

  // Jual Akun state
  const [sellerName, setSellerName] = useState("");
  const [highestRank, setHighestRank] = useState("");
  const [totalSkins, setTotalSkins] = useState("");
  const [bindStatus, setBindStatus] = useState("Change Email / Ubah Alamat Email Langsung");
  const [platformStatus, setPlatformStatus] = useState("ALLKOS / BERSIH DARI PLATFORM PIHAK KETIGA");
  const [askingPrice, setAskingPrice] = useState("");
  const [notes, setNotes] = useState("");

  const [photos, setPhotos] = useState<StagedPhoto[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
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

  const processPhotoFiles = async (rawFiles: File[]) => {
    const selected = rawFiles.filter(
      (f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)
    );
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

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = "";
    await processPhotoFiles(selected);
  };

  const handlePhotoDrop = async (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (compressing || photos.length >= 5) return;
    const dropped = Array.from(e.dataTransfer.files || []);
    await processPhotoFiles(dropped);
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
    setReadyResult(null);
  };

  const handleSubmitOffer = async () => {
    setErrorMsg("");
    setReadyResult(null);

    if (photos.length === 0) {
      setErrorMsg(
        "Unggah minimal 1 foto screenshot akun supaya link preview gambarnya otomatis ikut terkirim ke WhatsApp admin."
      );
      return;
    }

    setSubmitting(true);
    const waWindow = window.open("about:blank", "_blank");

    try {
      const fd = new FormData();
      fd.append("service_type", "jual_akun");
      fd.append("seller_name", sellerName);
      fd.append("highest_rank", highestRank);
      fd.append("total_skins", totalSkins.replace(/[^\d]/g, "") || "0");
      fd.append("asking_price", askingPrice.replace(/[^\d]/g, "") || "0");
      fd.append("bind_status", bindStatus);
      fd.append("platform_status", platformStatus);
      fd.append("notes", notes);
      for (const p of photos) {
        fd.append("files", p.file);
      }

      const res = await fetch("/api/sell-offers", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal mengunggah foto penawaran.");
      }

      const offerUrl = json.offerUrl as string;

      const lines = [
        "Halo Admin imannnxml, saya ingin MENJUAL AKUN MLBB saya.",
        sellerName ? `Nama: ${sellerName}` : null,
        highestRank ? `Rank tertinggi: ${highestRank}` : null,
        totalSkins ? `Jumlah skin: ${totalSkins}` : null,
        bindStatus ? `Proses Penyerahan Data: ${bindStatus}` : null,
        platformStatus ? `Status Platform: ${platformStatus}` : null,
        askingPrice ? `Harga yang diinginkan: Rp${askingPrice}` : null,
        notes ? `Keterangan tambahan: ${notes}` : null,
        offerUrl ? `Preview Foto Akun (klik untuk galeri HD): ${offerUrl}` : null,
        "Mohon bantu cek taksiran harga & prosesnya ya min.",
      ];

      const waUrl = buildWaUrl(lines.filter(Boolean).join("\n"), whatsappIntl);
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2.5 backdrop-blur-md sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[#121319] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#171820] px-4 py-3 sm:px-5 sm:py-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#ffd31b]/30 bg-[#ffd31b]/10 text-[#ffd31b] sm:h-10 sm:w-10">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                Jual / Beli Akun MLBB
              </h2>
              <p className="text-[11px] text-zinc-400 sm:text-xs">
                Admin WhatsApp Resmi: {whatsappDisplay}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition hover:bg-white/10 hover:text-white sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#090a0e] p-1">
            <button
              type="button"
              onClick={() => {
                setTab("buy");
                setErrorMsg("");
              }}
              className={`rounded-lg py-2 text-xs font-bold transition sm:py-2.5 sm:text-sm ${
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
              className={`rounded-lg py-2 text-xs font-bold transition sm:py-2.5 sm:text-sm ${
                tab === "sell" ? "bg-[#232530] text-[#ffd31b]" : "text-zinc-400 hover:text-white"
              }`}
            >
              Jual Akun (+Foto)
            </button>
          </div>

          {tab === "buy" && (
            <div className="mt-4 space-y-3.5">
              <p className="text-xs text-zinc-300 sm:text-sm">
                Cari stok akun sesuai bujet dan skin incaranmu, atau langsung konsultasi dengan admin.
              </p>

              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 sm:text-xs">
                Tipe Akun
                <select
                  value={buyCategory}
                  onChange={(e) => setBuyCategory(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b] sm:h-11"
                >
                  <option value="">Semua tipe akun</option>
                  <option value="Kolektor">Akun Kolektor (Legend / Collector / Collab)</option>
                  <option value="High Rank">Akun High Rank (Mythic / Honor / Glory / Immortal)</option>
                  <option value="Starter">Akun Starter / Smurf</option>
                </select>
              </label>

              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 sm:text-xs">
                Bujet Maksimal (Rp)
                <input
                  type="text"
                  inputMode="numeric"
                  value={buyBudget}
                  onChange={(e) => setBuyBudget(formatNumericInput(e.target.value))}
                  placeholder="Contoh: 500.000"
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b] sm:h-11"
                />
              </label>

              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 sm:text-xs">
                Hero, Skin, atau Rank Incaran
                <input
                  type="text"
                  value={buyWant}
                  onChange={(e) => setBuyWant(e.target.value)}
                  placeholder="Contoh: Hayabusa Shura, Fanny Aspirants, All Kosong"
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b] sm:h-11"
                />
              </label>

              <a
                href={buildWaUrl(buyWaMessage, whatsappIntl)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#ffd31b] py-3 text-sm font-bold text-[#08090d] transition hover:bg-[#ffe152] sm:py-3.5"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya Stok di WhatsApp
              </a>
            </div>
          )}

          {tab === "sell" && (
            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-[11px] text-emerald-100 sm:text-xs">
                <strong>Auto Preview Gambar di WhatsApp:</strong> Unggah screenshot akunmu di
                bawah. Sistem membuat tautan preview bergambar yang langsung diteruskan ke WhatsApp Admin.
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Nama (Opsional)
                  <input
                    type="text"
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    placeholder="Contoh: Raka"
                    className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  />
                </label>

                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Rank Tertinggi
                  <input
                    type="text"
                    value={highestRank}
                    onChange={(e) => setHighestRank(e.target.value)}
                    placeholder="Glory 65 Bintang"
                    className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Jumlah Skin
                  <input
                    type="text"
                    inputMode="numeric"
                    value={totalSkins}
                    onChange={(e) => setTotalSkins(e.target.value.replace(/[^\d]/g, ""))}
                    placeholder="Contoh: 210"
                    className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  />
                </label>

                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  Harga Diinginkan (Rp)
                  <input
                    type="text"
                    inputMode="numeric"
                    value={askingPrice}
                    onChange={(e) => setAskingPrice(formatNumericInput(e.target.value))}
                    placeholder="850.000"
                    className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  />
                </label>
              </div>

              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                PROSES PENYERAHAN DATA
                <select
                  value={bindStatus}
                  onChange={(e) => setBindStatus(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                >
                  <option value="Change Email / Ubah Alamat Email Langsung">
                    Change Email / Ubah Alamat Email Langsung
                  </option>
                  <option value="Take SGmail Fresh">Take SGmail Fresh</option>
                </select>
              </label>

              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                STATUS PLATFORM
                <select
                  value={platformStatus}
                  onChange={(e) => setPlatformStatus(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#0a0b0f] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                >
                  <option value="ALLKOS / BERSIH DARI PLATFORM PIHAK KETIGA">
                    ALLKOS / BERSIH DARI PLATFORM PIHAK KETIGA
                  </option>
                  <option value="MINUS PLATFORM">MINUS PLATFORM</option>
                </select>
              </label>

              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                Detail Skin / Catatan
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Ada Collector Ling, Legend Lunox, minus tidak ada."
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#0a0b0f] p-2.5 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                />
              </label>

              {/* Photo Upload Zone */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                  <span>Upload Screenshot Akun (Maks 5)</span>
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
                  onDragEnter={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragActive(true);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!dragActive) setDragActive(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragActive(false);
                  }}
                  onDrop={handlePhotoDrop}
                  className={`mt-1.5 flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-3 py-4 text-center transition disabled:opacity-50 ${
                    dragActive
                      ? "border-[#ffd31b] bg-[#ffd31b]/15"
                      : "border-white/25 bg-[#0a0b0f] hover:border-[#ffd31b]/70"
                  }`}
                >
                  {compressing ? (
                    <Loader2 className="h-5 w-5 animate-spin text-[#ffd31b]" />
                  ) : (
                    <Upload className="h-5 w-5 text-[#ffd31b]" />
                  )}
                  <span className="text-xs font-semibold text-white sm:text-sm">
                    {compressing
                      ? "Mengompres gambar..."
                      : dragActive
                      ? "Lepaskan foto di sini..."
                      : "Drag & Drop atau Pilih Screenshot Profil & Skin"}
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    Otomatis dikompres jernih agar muncul sebagai preview di WhatsApp
                  </span>
                </button>

                {photos.length > 0 && (
                  <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-5">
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
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                  {errorMsg}
                </p>
              )}

              {readyResult && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-100">
                  <div className="flex items-center gap-2 font-bold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    Link Preview Foto Siap &amp; Diteruskan ke WhatsApp!
                  </div>
                  {readyResult.offerUrl && (
                    <a
                      href={readyResult.offerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 break-all underline"
                    >
                      Lihat preview: {readyResult.offerUrl}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  )}
                  <a
                    href={readyResult.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-2 font-bold text-black hover:bg-emerald-400"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Buka WhatsApp Sekarang
                  </a>
                </div>
              )}

              <button
                type="button"
                disabled={submitting || compressing}
                onClick={handleSubmitOffer}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ffd31b] py-3 text-xs font-extrabold text-[#08090d] transition hover:bg-[#ffe152] disabled:opacity-60 sm:py-3.5 sm:text-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyiapkan Preview Foto &amp; Membuka WhatsApp...
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-4 w-4" />
                    Kirim Penawaran &amp; Preview Foto ke WhatsApp
                  </>
                )}
              </button>
            </div>
          )}

          <div className="mt-4 flex items-center justify-center gap-2 border-t border-white/10 pt-3 text-[11px] text-zinc-400 sm:text-xs">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#ffd31b]" />
            <span>Jangan bagikan email login, password, atau kode OTP di form.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
