"use client";

import { useRef, useState } from "react";
import { Upload, Trash2, Loader2, Eye, EyeOff, Calendar } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { uploadAdminImage } from "@/lib/admin-upload";
import { compressImageFile, formatBytes } from "@/lib/image-compress";
import type { TestimonialItem } from "@/lib/types";

interface TestimonialManagerProps {
  initialItems: TestimonialItem[];
  onRefresh: () => Promise<void>;
}

export default function TestimonialManager({
  initialItems,
  onRefresh,
}: TestimonialManagerProps) {
  const supabase = createClient();
  const [customerName, setCustomerName] = useState("");
  const [category, setCategory] = useState("Beli Akun");
  const [caption, setCaption] = useState("");
  const [customDate, setCustomDate] = useState("");
  const [uploading, setUploading] = useState(false);
  const [info, setInfo] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    setUploading(true);
    setInfo("");
    let origTotal = 0;
    let compTotal = 0;

    try {
      const createdAtIso = customDate
        ? new Date(`${customDate}T12:00:00`).toISOString()
        : new Date().toISOString();

      for (const file of files) {
        const res = await compressImageFile(file, {
          maxWidth: 1280,
          maxHeight: 1600,
          quality: 0.84,
          mimeType: "image/webp",
        });
        origTotal += res.originalBytes;
        compTotal += res.compressedBytes;

        const publicUrl = await uploadAdminImage("testimonial-images", "reviews", res.file);
        const { error: dbErr } = await supabase.from("testimonials").insert({
          image_url: publicUrl,
          customer_name: customerName.trim(),
          category,
          caption: caption.trim(),
          is_active: true,
          sort_order: initialItems.length,
          created_at: createdAtIso,
        });
        if (dbErr) throw dbErr;
      }

      setCustomerName("");
      setCaption("");
      setCustomDate("");
      setInfo(
        `${files.length} testimoni ditambahkan (kompresi: ${formatBytes(origTotal)} → ${formatBytes(
          compTotal
        )})`
      );
      await onRefresh();
    } catch (err) {
      alert("Gagal mengunggah testimoni: " + (err instanceof Error ? err.message : "Error"));
    } finally {
      setUploading(false);
    }
  };

  const toggleActive = async (item: TestimonialItem) => {
    await supabase
      .from("testimonials")
      .update({ is_active: !item.is_active })
      .eq("id", item.id);
    await onRefresh();
  };

  const remove = async (id: string) => {
    if (!confirm("Hapus foto testimoni ini?")) return;
    await supabase.from("testimonials").delete().eq("id", id);
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
          Kelola Testimoni
        </h2>
        <p className="text-xs text-zinc-400">
          Foto bukti transaksi otomatis dikompres jernih dan menampilkan tanggal testimoni.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#12131a] p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Nama Pembeli (Opsional)
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Contoh: @buyer_mlbb"
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Kategori Layanan
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            >
              <option value="Beli Akun">Beli Akun</option>
              <option value="Jual Akun">Jual Akun</option>
              <option value="Joki Rank">Joki Rank</option>
              <option value="Rekber">Rekber / Midman</option>
            </select>
          </label>

          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Tanggal (Opsional)
            <input
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Keterangan Singkat (Opsional)
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Contoh: Sold akun Collector 250 skin"
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleUpload}
          className="hidden"
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ffd31b] px-5 py-2.5 text-sm font-extrabold text-black hover:bg-[#ffe152] disabled:opacity-60 sm:w-auto"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading ? "Mengompres & Mengunggah..." : "Upload Foto Testimoni"}
          </button>
          {info && <span className="text-xs text-emerald-300">{info}</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {initialItems.map((item) => (
          <div
            key={item.id}
            className={`overflow-hidden rounded-xl border bg-[#121319] sm:rounded-2xl ${
              item.is_active ? "border-white/15" : "border-white/5 opacity-55"
            }`}
          >
            <div className="aspect-[4/5] bg-[#090a0e]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image_url} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="p-2.5 sm:p-3">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="rounded bg-[#ffd31b]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#ffd31b]">
                  {item.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400">
                  <Calendar className="h-2.5 w-2.5 text-[#ffd31b]" />
                  {new Date(item.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <p className="mt-1 truncate text-xs font-bold text-white">
                {item.customer_name || "Pelanggan IMANNNXML"}
              </p>
              {item.caption && <p className="truncate text-[11px] text-zinc-400">{item.caption}</p>}
              <div className="mt-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleActive(item)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 py-1.5 text-[10px] font-semibold text-zinc-200 hover:bg-white/10 sm:text-[11px]"
                >
                  {item.is_active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {item.is_active ? "Tampil" : "Sembunyi"}
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500 hover:text-white"
                  title="Hapus"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
