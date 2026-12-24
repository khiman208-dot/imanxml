"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  Check,
  X,
  Tag,
  Lock,
  Sparkles,
  BadgeCheck,
  RotateCcw,
  Zap,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { uploadAdminImage } from "@/lib/admin-upload";
import { compressImageFile, formatBytes } from "@/lib/image-compress";
import { formatIdr } from "@/lib/constants";
import { mlbbData } from "@/lib/mlbb";
import { LANE_CATEGORIES, computeAccountPrice } from "@/lib/pricing";
import type { AccountItem, AccountStatus, FlashSaleConfig } from "@/lib/types";

interface CatalogManagerProps {
  initialAccounts: AccountItem[];
  flashSale: FlashSaleConfig;
  onRefresh: () => Promise<void>;
}

function formatPriceDots(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "");
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID").format(Number(digits));
}

export default function CatalogManager({
  initialAccounts,
  flashSale,
  onRefresh,
}: CatalogManagerProps) {
  const supabase = createClient();

  const [flashEnabled, setFlashEnabled] = useState(flashSale.enabled);
  const [flashPercent, setFlashPercent] = useState(flashSale.percent);
  const [savingFlash, setSavingFlash] = useState(false);
  const [flashSavedMsg, setFlashSavedMsg] = useState("");

  useEffect(() => {
    setFlashEnabled(flashSale.enabled);
    setFlashPercent(flashSale.percent);
  }, [flashSale.enabled, flashSale.percent]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [discountPercent, setDiscountPercent] = useState("0");
  const [laneCategory, setLaneCategory] = useState("");
  const [negotiable, setNegotiable] = useState(true);
  const [rank, setRank] = useState("Mythic");
  const [totalSkins, setTotalSkins] = useState("0");
  const [bindStatus, setBindStatus] = useState("All Kosong / Monsep");
  const [status, setStatus] = useState<AccountStatus>("available");
  const [featured, setFeatured] = useState(false);
  const [description, setDescription] = useState("");
  const [heroes, setHeroes] = useState<string[]>([]);
  const [skins, setSkins] = useState<string[]>([]);
  const [skinTiers, setSkinTiers] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);

  const [heroSearch, setHeroSearch] = useState("");
  const [skinSearch, setSkinSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [compressInfo, setCompressInfo] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const openCreate = () => {
    setEditingId(null);
    const existingNums = initialAccounts
      .map((a) => /^AKUN-(\d+)$/i.exec(a.code.trim()))
      .filter((m): m is RegExpExecArray => Boolean(m))
      .map((m) => Number(m[1]));
    const nextNum = Math.max(0, ...existingNums) + 1;
    setCode(`AKUN-${String(nextNum).padStart(3, "0")}`);
    setTitle("");
    setPrice("");
    setDiscountPercent("0");
    setLaneCategory("");
    setNegotiable(true);
    setRank("Mythical Glory");
    setTotalSkins("100");
    setBindStatus("All Kosong / Monsep");
    setStatus("available");
    setFeatured(false);
    setDescription("");
    setHeroes([]);
    setSkins([]);
    setSkinTiers([]);
    setImages([]);
    setCompressInfo("");
    setFormOpen(true);
  };

  const openEdit = (acc: AccountItem) => {
    setEditingId(acc.id);
    setCode(acc.code);
    setTitle(acc.title);
    setPrice(formatPriceDots(String(acc.price)));
    setDiscountPercent(String(acc.discount_percent || 0));
    setLaneCategory(acc.lane_category || "");
    setNegotiable(acc.negotiable);
    setRank(acc.rank);
    setTotalSkins(String(acc.total_skins));
    setBindStatus(acc.bind_status);
    setStatus(acc.status);
    setFeatured(acc.featured);
    setDescription(acc.description);
    setHeroes(acc.heroes || []);
    setSkins(acc.skins || []);
    setSkinTiers(acc.skin_tiers || []);
    setImages(acc.images || []);
    setCompressInfo("");
    setFormOpen(true);
  };

  const liveNumericPrice = Number(price.replace(/[^\d]/g, "")) || 0;
  const liveBasicPct = Math.min(95, Math.max(0, Number(discountPercent) || 0));
  const livePricing = computeAccountPrice(liveNumericPrice, liveBasicPct, status, {
    enabled: flashEnabled,
    percent: flashPercent,
  });

  const filteredHeroes = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    return mlbbData.heroes
      .filter((h) => !q || h.name.toLowerCase().includes(q))
      .slice(0, 12);
  }, [heroSearch]);

  const filteredSkins = useMemo(() => {
    const q = skinSearch.trim().toLowerCase();
    if (!q) return [];
    return mlbbData.skins
      .filter(
        (s) =>
          s.id.toLowerCase().includes(q) ||
          s.tag.toLowerCase().includes(q) ||
          s.tier.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [skinSearch]);

  const processUploadFiles = async (rawFiles: File[]) => {
    const files = rawFiles.filter(
      (f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)
    );
    if (!files.length) return;

    setUploading(true);
    setCompressInfo("");
    let totalOrig = 0;
    let totalComp = 0;
    const uploaded: string[] = [];

    try {
      for (const file of files) {
        const res = await compressImageFile(file, {
          maxWidth: 1440,
          maxHeight: 1440,
          quality: 0.84,
          mimeType: "image/webp",
        });
        totalOrig += res.originalBytes;
        totalComp += res.compressedBytes;

        const url = await uploadAdminImage("catalog-images", "accounts", res.file);
        uploaded.push(url);
      }

      setImages((prev) => [...prev, ...uploaded]);
      setCompressInfo(
        `${uploaded.length} foto dikompres jernih: ${formatBytes(totalOrig)} → ${formatBytes(
          totalComp
        )}`
      );
    } catch (err) {
      alert("Gagal mengunggah foto: " + (err instanceof Error ? err.message : "Error"));
    } finally {
      setUploading(false);
    }
  };

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    await processUploadFiles(files);
  };

  const handleDropPhotos = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (uploading) return;
    const files = Array.from(e.dataTransfer.files || []);
    await processUploadFiles(files);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !liveNumericPrice) {
      alert("Judul post dan harga akun wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        code: code.trim() || `AKUN-${Date.now().toString().slice(-4)}`,
        title: title.trim(),
        price: liveNumericPrice,
        discount_percent: Math.min(95, Math.max(0, Math.round(Number(discountPercent) || 0))),
        lane_category: laneCategory.trim(),
        negotiable,
        rank: rank.trim() || "Mythic",
        total_skins: Number(totalSkins.replace(/[^\d]/g, "")) || 0,
        bind_status: bindStatus.trim() || "All Kosong / Monsep",
        status,
        featured,
        description: description.trim(),
        heroes,
        skins,
        skin_tiers: skinTiers,
        images,
      };

      if (editingId) {
        const { error } = await supabase.from("accounts").update(payload).eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("accounts").insert(payload);
        if (error) throw error;
      }

      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      alert("Gagal menyimpan akun: " + (err instanceof Error ? err.message : "Error"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin hapus postingan akun ini?")) return;
    setBusyId(id);
    const { error } = await supabase.from("accounts").delete().eq("id", id);
    setBusyId(null);
    if (error) alert("Gagal menghapus: " + error.message);
    else await onRefresh();
  };

  const toggleNegotiableQuick = async (acc: AccountItem) => {
    setBusyId(acc.id);
    const { error } = await supabase
      .from("accounts")
      .update({ negotiable: !acc.negotiable })
      .eq("id", acc.id);
    setBusyId(null);
    if (!error) await onRefresh();
  };

  const markSoldQuick = async (acc: AccountItem) => {
    if (acc.status === "sold") return;
    setBusyId(acc.id);
    const { error } = await supabase
      .from("accounts")
      .update({ status: "sold" })
      .eq("id", acc.id);
    setBusyId(null);
    if (error) alert("Gagal update status Sold: " + error.message);
    else await onRefresh();
  };

  const saveFlashSale = async (nextEnabled = flashEnabled, nextPercent = flashPercent) => {
    setSavingFlash(true);
    setFlashSavedMsg("");
    const clampedPct = Math.min(95, Math.max(1, Math.round((Number(nextPercent) || 15) * 10) / 10));
    const { error } = await supabase.from("store_settings").upsert(
      {
        key: "flash_sale",
        value: { enabled: nextEnabled, percent: clampedPct },
      },
      { onConflict: "key" }
    );
    setSavingFlash(false);
    if (error) {
      alert("Gagal menyimpan Flash Sale: " + error.message);
    } else {
      setFlashPercent(clampedPct);
      setFlashSavedMsg("Tersimpan!");
      setTimeout(() => setFlashSavedMsg(""), 2500);
      await onRefresh();
    }
  };

  const readyCount = initialAccounts.filter((a) => a.status === "available").length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Global Flash Sale Control Card */}
      <div className="rounded-2xl border border-red-500/30 bg-gradient-to-br from-[#191114] via-[#12131a] to-[#12131a] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#ffd31b]">
              <Zap className="h-4 w-4 text-red-400" />
              <span>Flash Sale Global ({readyCount} Akun Ready)</span>
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              {flashEnabled
                ? `Aktif (${flashPercent}%): Semua akun Ready otomatis diskon compound (mis. Basic 20% + Flash 15% = 32%).`
                : "Nonaktif: hanya diskon basic per akun yang berlaku."}
            </p>
          </div>

          <button
            type="button"
            disabled={savingFlash}
            onClick={() => {
              const next = !flashEnabled;
              setFlashEnabled(next);
              void saveFlashSale(next, flashPercent);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              flashEnabled
                ? "bg-red-500 text-white shadow-lg shadow-red-500/25"
                : "bg-zinc-800 text-zinc-300 ring-1 ring-white/10"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Flash Sale: {flashEnabled ? "ON" : "OFF"}</span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
          <span className="text-[11px] font-semibold text-zinc-300">Besar Flash Sale:</span>
          {[10, 15, 20, 30].map((pct) => (
            <button
              key={pct}
              type="button"
              disabled={savingFlash}
              onClick={() => {
                setFlashPercent(pct);
                void saveFlashSale(flashEnabled, pct);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                flashPercent === pct
                  ? "bg-[#ffd31b] text-black"
                  : "border border-white/15 bg-white/5 text-zinc-200 hover:border-[#ffd31b]/50"
              }`}
            >
              {pct}%
            </button>
          ))}
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={95}
              value={flashPercent}
              onChange={(e) => setFlashPercent(Number(e.target.value))}
              className="h-7 w-16 rounded-lg border border-white/15 bg-[#090a0e] px-2 text-center text-xs text-white outline-none focus:border-[#ffd31b]"
            />
            <span className="text-xs text-zinc-400">%</span>
            <button
              type="button"
              disabled={savingFlash}
              onClick={() => void saveFlashSale(flashEnabled, flashPercent)}
              className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-[#ffd31b] hover:text-black"
            >
              Terapkan
            </button>
          </div>
          {flashSavedMsg && (
            <span className="text-xs font-semibold text-emerald-300">{flashSavedMsg}</span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
            Kelola Katalog Akun
          </h2>
          <p className="text-[11px] text-zinc-400 sm:text-xs">
            Upload foto otomatis dikompres WebP. Gunakan shortcut Sold atau Edit untuk batal sold.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ffd31b] px-4 py-2.5 text-sm font-extrabold text-black hover:bg-[#ffe152] sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Posting Akun Baru
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#ffd31b]/35 bg-[#12131a] p-4 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-display text-lg font-bold text-[#ffd31b] sm:text-xl">
              {editingId ? "Edit Postingan Akun" : "Posting Akun Baru"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Kode Akun
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Harga Normal (Rp)
              <input
                type="text"
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(formatPriceDots(e.target.value))}
                placeholder="1.650.000"
                required
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-bold text-[#ffd31b] outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Diskon Basic (%)
              <input
                type="number"
                min={0}
                max={95}
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                placeholder="0"
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Kategori / Lane Akun
              <select
                value={laneCategory}
                onChange={(e) => setLaneCategory(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              >
                <option value="">Tidak Ditentukan</option>
                {LANE_CATEGORIES.map((lane) => (
                  <option key={lane} value={lane}>
                    {lane}
                  </option>
                ))}
              </select>
            </label>

            <label className="col-span-2 text-[11px] font-bold uppercase tracking-wider text-zinc-300 lg:col-span-4">
              Judul Post
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Akun Kolektor Hayabusa Shura & Lunox Legend"
                required
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
          </div>

          {/* Live Price + Compound Discount Preview */}
          {liveNumericPrice > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ffd31b]/25 bg-[#ffd31b]/10 px-3.5 py-2 text-xs">
              <div className="text-zinc-200">
                <span className="font-semibold">Simulasi Harga Tampil: </span>
                {livePricing.hasDiscount ? (
                  <>
                    <span className="text-zinc-400 line-through">
                      {formatIdr(livePricing.originalPrice)}
                    </span>{" "}
                    <strong className="text-sm text-[#ffd31b]">
                      {formatIdr(livePricing.finalPrice)}
                    </strong>
                  </>
                ) : (
                  <strong className="text-sm text-[#ffd31b]">
                    {formatIdr(livePricing.finalPrice)}
                  </strong>
                )}
              </div>
              {livePricing.hasDiscount && (
                <span className="rounded-md bg-red-500/90 px-2 py-0.5 text-[11px] font-bold text-white">
                  {livePricing.basicDiscount > 0 && livePricing.flashDiscount > 0
                    ? `Basic ${livePricing.basicDiscount}% + Flash ${livePricing.flashDiscount}% = Total ${livePricing.totalDiscount}%`
                    : `Diskon ${livePricing.totalDiscount}%`}
                </span>
              )}
            </div>
          )}

          {/* Toggle Bisa Ditawar ON/OFF + Status + Rank + Total Skin */}
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="col-span-2 rounded-xl border border-white/15 bg-[#090a0e] p-2.5 sm:col-span-1">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Nego (Di Bawah Judul)
              </span>
              <button
                type="button"
                onClick={() => setNegotiable((v) => !v)}
                className={`mt-1.5 flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-bold transition ${
                  negotiable
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                    : "bg-zinc-800 text-zinc-300 ring-1 ring-white/10"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {negotiable ? <Tag className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  {negotiable ? "Bisa Ditawar" : "Harga Pas"}
                </span>
                <span className="rounded bg-black/40 px-1.5 py-0.5 text-[10px]">
                  {negotiable ? "ON" : "OFF"}
                </span>
              </button>
            </div>

            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Rank Akun
              <input
                type="text"
                value={rank}
                onChange={(e) => setRank(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Total Skin
              <input
                type="number"
                min={0}
                value={totalSkins}
                onChange={(e) => setTotalSkins(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                Status Stok
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AccountStatus)}
                  className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                >
                  <option value="available">Ready (Tersedia)</option>
                  <option value="booked">Booked</option>
                  <option value="sold">Terjual (Sold)</option>
                </select>
              </label>
              {status === "sold" && (
                <button
                  type="button"
                  onClick={() => setStatus("available")}
                  className="mt-1.5 inline-flex w-full items-center justify-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/10 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/20"
                >
                  <RotateCcw className="h-3 w-3" />
                  Tidak Jadi Sold (Kembalikan Ready)
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Status Bind / Keamanan
              <input
                type="text"
                value={bindStatus}
                onChange={(e) => setBindStatus(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-xl border border-white/15 bg-[#090a0e] px-3.5 py-2.5 text-xs font-semibold text-zinc-200 sm:text-sm">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#ffd31b]"
              />
              Tampilkan di urutan teratas katalog (Featured)
            </label>
          </div>

          {/* Hero & Skin Tags */}
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#090a0e] p-3">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                Tag Hero Unggulan ({heroes.length} dipilih)
              </label>
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Cari hero (Hayabusa, Fanny, Lunox)..."
                className="mt-1.5 h-9 w-full rounded-lg border border-white/15 bg-[#121319] px-3 text-xs text-white outline-none focus:border-[#ffd31b]"
              />
              <div className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                {filteredHeroes.map((h) => {
                  const active = heroes.includes(h.name);
                  return (
                    <button
                      key={h.name}
                      type="button"
                      onClick={() =>
                        setHeroes((prev) =>
                          active ? prev.filter((x) => x !== h.name) : [...prev, h.name]
                        )
                      }
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                        active ? "bg-[#ffd31b] text-black" : "bg-white/5 text-zinc-300"
                      }`}
                    >
                      {active ? "✓ " : "+ "}
                      {h.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#090a0e] p-3">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                Tag Skin &amp; Seri ({skins.length + skinTiers.length} dipilih)
              </label>
              <input
                type="text"
                value={skinSearch}
                onChange={(e) => setSkinSearch(e.target.value)}
                placeholder="Ketik nama skin MLBB (Shura, Aspirants)..."
                className="mt-1.5 h-9 w-full rounded-lg border border-white/15 bg-[#121319] px-3 text-xs text-white outline-none focus:border-[#ffd31b]"
              />
              {filteredSkins.length > 0 && (
                <div className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                  {filteredSkins.map((s) => {
                    const active = skins.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          setSkins((prev) =>
                            active ? prev.filter((x) => x !== s.id) : [...prev, s.id]
                          )
                        }
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                          active ? "bg-[#ffd31b] text-black" : "bg-white/5 text-zinc-300"
                        }`}
                      >
                        {s.id}
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="mt-2 flex max-h-20 flex-wrap gap-1 overflow-y-auto">
                {mlbbData.categories.slice(0, 14).map((cat) => {
                  const active = skinTiers.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        setSkinTiers((prev) =>
                          active ? prev.filter((x) => x !== cat) : [...prev, cat]
                        )
                      }
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        active
                          ? "bg-emerald-400 text-black"
                          : "border border-white/10 bg-white/5 text-zinc-400"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <label className="mt-3 block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Deskripsi / Detail Akun
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail emblem, winrate, efek recall, daftar skin unggulan..."
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#090a0e] p-2.5 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          {/* Compressed Photo Uploader (Click + Drag & Drop) */}
          <div className="mt-3">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Foto Screenshot Akun (Kompres Otomatis WebP)
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleUploadPhotos}
              className="hidden"
            />
            <div
              role="button"
              tabIndex={0}
              onClick={() => !uploading && fileRef.current?.click()}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !uploading) {
                  e.preventDefault();
                  fileRef.current?.click();
                }
              }}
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
                if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                setDragActive(false);
              }}
              onDrop={handleDropPhotos}
              className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-5 text-center transition ${
                dragActive
                  ? "border-[#ffd31b] bg-[#ffd31b]/20 shadow-lg shadow-[#ffd31b]/10"
                  : "border-[#ffd31b]/45 bg-[#ffd31b]/5 hover:border-[#ffd31b] hover:bg-[#ffd31b]/10"
              } ${uploading ? "pointer-events-none opacity-70" : ""}`}
            >
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#ffd31b]" />
              ) : (
                <Upload className="h-5 w-5 text-[#ffd31b]" />
              )}
              <span className="text-xs font-bold text-[#ffd31b] sm:text-sm">
                {uploading
                  ? "Mengompres & Mengunggah Foto..."
                  : dragActive
                  ? "Lepaskan Foto di Sini untuk Upload!"
                  : "Drag & Drop Foto ke Sini atau Klik Upload Foto Akun"}
              </span>
              <span className="text-[11px] text-zinc-400">
                Bisa seret banyak file sekaligus (JPG, PNG, WebP) • Otomatis kompres jernih
              </span>
              {compressInfo && <span className="text-xs font-semibold text-emerald-300">{compressInfo}</span>}
            </div>

            {images.length > 0 && (
              <div className="mt-2.5 grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-lg border border-white/15 bg-[#090a0e] sm:h-20 sm:w-28"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute right-1 top-1 rounded bg-black/80 p-1 text-red-400 hover:bg-red-600 hover:text-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 flex gap-2.5 border-t border-white/10 pt-3.5 sm:justify-end">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="flex-1 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-white/5 sm:flex-none"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex flex-[2] items-center justify-center gap-2 rounded-xl bg-[#ffd31b] px-5 py-2.5 text-sm font-extrabold text-black hover:bg-[#ffe152] disabled:opacity-60 sm:flex-none"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Simpan Akun
            </button>
          </div>
        </form>
      )}

      {/* Existing Accounts List */}
      <div className="grid gap-2.5 sm:gap-3">
        {initialAccounts.map((acc) => {
          const isSold = acc.status === "sold";
          const isBooked = acc.status === "booked";
          const pricing = computeAccountPrice(
            acc.price,
            acc.discount_percent || 0,
            acc.status,
            { enabled: flashEnabled, percent: flashPercent }
          );

          return (
            <div
              key={acc.id}
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-3 sm:flex-row sm:items-center sm:p-4 ${
                isSold
                  ? "border-red-500/25 bg-[#111015] opacity-80"
                  : "border-white/10 bg-[#121319]"
              }`}
            >
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={acc.images?.[0] || "/images/heroes/hayabusa.webp"}
                  alt=""
                  className="h-14 w-20 shrink-0 rounded-xl border border-white/10 object-cover sm:h-16 sm:w-24"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[#ffd31b]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#ffd31b] sm:text-[11px]">
                      {acc.code}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                        isSold
                          ? "bg-red-500/90 text-white"
                          : isBooked
                          ? "bg-amber-400 text-black"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {isSold ? "SOLD" : isBooked ? "BOOKED" : "READY"}
                    </span>
                    {acc.lane_category && (
                      <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                        {acc.lane_category}
                      </span>
                    )}
                    {pricing.hasDiscount && (
                      <span className="rounded bg-red-500/90 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                        -{pricing.totalDiscount}%
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                    <span className="text-xs font-extrabold text-[#ffd31b] sm:text-sm">
                      {formatIdr(pricing.finalPrice)}
                    </span>
                    {pricing.hasDiscount && (
                      <span className="text-[11px] text-zinc-400 line-through">
                        {formatIdr(pricing.originalPrice)}
                      </span>
                    )}
                  </div>

                  <p className="mt-0.5 line-clamp-1 text-sm font-bold text-white sm:text-base">
                    {acc.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                    <span>
                      {acc.rank} • {acc.total_skins} Skin
                    </span>
                    <button
                      type="button"
                      disabled={busyId === acc.id}
                      onClick={() => toggleNegotiableQuick(acc)}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                        acc.negotiable
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-white/10 text-zinc-300"
                      }`}
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      {acc.negotiable ? "Nego: ON" : "Nego: OFF"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 sm:flex sm:shrink-0 sm:items-center sm:gap-2">
                {isSold ? (
                  <span className="inline-flex items-center justify-center gap-1 rounded-xl border border-red-500/30 bg-red-500/15 px-2.5 py-2 text-[11px] font-extrabold text-red-200">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Sold
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === acc.id}
                    onClick={() => markSoldQuick(acc)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-2 text-[11px] font-extrabold text-emerald-300 transition hover:bg-emerald-500 hover:text-black disabled:opacity-50"
                    title="Shortcut: langsung tandai terjual (Sold)"
                  >
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Sold
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => openEdit(acc)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-2 text-[11px] font-bold text-white hover:border-[#ffd31b] hover:text-[#ffd31b]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>

                <button
                  type="button"
                  disabled={busyId === acc.id}
                  onClick={() => handleDelete(acc.id)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-[11px] font-bold text-red-300 hover:bg-red-500 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
