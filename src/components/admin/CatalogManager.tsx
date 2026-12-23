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
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { uploadAdminImage } from "@/lib/admin-upload";
import { compressImageFile, formatBytes } from "@/lib/image-compress";
import { formatIdr } from "@/lib/constants";
import { mlbbData } from "@/lib/mlbb";
import type { AccountItem, AccountStatus, ShowcaseConfig } from "@/lib/types";

interface CatalogManagerProps {
  initialAccounts: AccountItem[];
  showcaseConfig: ShowcaseConfig;
  onRefresh: () => Promise<void>;
}

export default function CatalogManager({
  initialAccounts,
  showcaseConfig,
  onRefresh,
}: CatalogManagerProps) {
  const supabase = createClient();
  const [showcaseEnabled, setShowcaseEnabled] = useState(showcaseConfig.enabled);
  const [showcaseLimit, setShowcaseLimit] = useState(showcaseConfig.limit);
  useEffect(() => {
    setShowcaseEnabled(showcaseConfig.enabled);
    setShowcaseLimit(showcaseConfig.limit);
  }, [showcaseConfig.enabled, showcaseConfig.limit]);
  const [savingShowcase, setSavingShowcase] = useState(false);
  const [showcaseSavedMsg, setShowcaseSavedMsg] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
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
  const [compressInfo, setCompressInfo] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const openCreate = () => {
    setEditingId(null);
    const nextNum = initialAccounts.length + 1;
    setCode(`IMN-${String(nextNum).padStart(3, "0")}`);
    setTitle("");
    setPrice("");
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
    setPrice(String(acc.price));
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

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price.trim()) {
      alert("Judul post dan harga akun wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        code: code.trim() || `IMN-${Date.now().toString().slice(-4)}`,
        title: title.trim(),
        price: Number(price.replace(/[^\d]/g, "")) || 0,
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

  const saveShowcaseSettings = async (nextEnabled = showcaseEnabled, nextLimit = showcaseLimit) => {
    setSavingShowcase(true);
    setShowcaseSavedMsg("");
    const clampedLimit = Math.min(20, Math.max(1, Math.floor(Number(nextLimit) || 5)));
    const { error } = await supabase.from("store_settings").upsert(
      {
        key: "hero_showcase",
        value: { enabled: nextEnabled, limit: clampedLimit },
      },
      { onConflict: "key" }
    );
    setSavingShowcase(false);
    if (error) {
      alert("Gagal menyimpan pengaturan showcase: " + error.message);
    } else {
      setShowcaseLimit(clampedLimit);
      setShowcaseSavedMsg("Tersimpan!");
      setTimeout(() => setShowcaseSavedMsg(""), 2500);
      await onRefresh();
    }
  };

  const readyCount = initialAccounts.filter((a) => a.status === "available").length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Showcase Hero Setting Card */}
      <div className="rounded-2xl border border-white/10 bg-[#12131a] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#ffd31b]">
              <Sparkles className="h-4 w-4" />
              <span>Setting Showcase Akun di Hero Section</span>
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              {showcaseEnabled
                ? `Aktif: menampilkan hingga ${showcaseLimit} akun Ready (saat ini tersedia ${readyCount} akun Ready).`
                : "Nonaktif: pilihan showcase akun di hero disembunyikan."}
            </p>
          </div>

          <button
            type="button"
            disabled={savingShowcase}
            onClick={() => {
              const next = !showcaseEnabled;
              setShowcaseEnabled(next);
              void saveShowcaseSettings(next, showcaseLimit);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              showcaseEnabled
                ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                : "bg-zinc-800 text-zinc-300 ring-1 ring-white/10"
            }`}
          >
            <span>Showcase: {showcaseEnabled ? "ON (Aktif)" : "OFF (Nonaktif)"}</span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
          <span className="text-[11px] font-semibold text-zinc-300">Jumlah Showcase:</span>
          {[3, 5, 7].map((n) => (
            <button
              key={n}
              type="button"
              disabled={savingShowcase}
              onClick={() => {
                setShowcaseLimit(n);
                void saveShowcaseSettings(showcaseEnabled, n);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                showcaseLimit === n
                  ? "bg-[#ffd31b] text-black"
                  : "border border-white/15 bg-white/5 text-zinc-200 hover:border-[#ffd31b]/50"
              }`}
            >
              {n} Akun
            </button>
          ))}
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              max={20}
              value={showcaseLimit}
              onChange={(e) => setShowcaseLimit(Number(e.target.value))}
              className="h-7 w-16 rounded-lg border border-white/15 bg-[#090a0e] px-2 text-center text-xs text-white outline-none focus:border-[#ffd31b]"
            />
            <button
              type="button"
              disabled={savingShowcase}
              onClick={() => void saveShowcaseSettings(showcaseEnabled, showcaseLimit)}
              className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-[#ffd31b] hover:text-black"
            >
              Terapkan
            </button>
          </div>
          {showcaseSavedMsg && (
            <span className="text-xs font-semibold text-emerald-300">{showcaseSavedMsg}</span>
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
              Harga (IDR)
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="850000"
                required
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="col-span-2 text-[11px] font-bold uppercase tracking-wider text-zinc-300">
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
              Tampilkan di urutan teratas (Featured)
            </label>
          </div>

          {/* Hero & Skin Tags (compact scrollable pickers on mobile) */}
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

          {/* Compressed Photo Uploader */}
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
            <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#ffd31b]/50 bg-[#ffd31b]/10 px-4 py-2.5 text-xs font-bold text-[#ffd31b] hover:bg-[#ffd31b]/20"
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {uploading ? "Mengompres & Mengunggah..." : "Upload Foto Akun"}
              </button>
              {compressInfo && <span className="text-xs text-emerald-300">{compressInfo}</span>}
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

      {/* Existing Accounts List — Compact Mobile Cards + Shortcut Sold */}
      <div className="grid gap-2.5 sm:gap-3">
        {initialAccounts.map((acc) => {
          const isSold = acc.status === "sold";
          const isBooked = acc.status === "booked";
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
                    <span className="text-xs font-extrabold text-[#ffd31b] sm:text-sm">
                      {formatIdr(acc.price)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm font-bold text-white sm:text-base">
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
