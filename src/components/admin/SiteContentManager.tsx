"use client";

import { useEffect, useState } from "react";
import {
  Palette,
  Save,
  RotateCcw,
  Loader2,
  CheckCircle2,
  ChevronDown,
  Plus,
  Trash2,
  Globe,
  Sparkles,
  ShoppingBag,
  MessageSquareQuote,
  BookOpen,
  HelpCircle,
  LayoutTemplate,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_SITE_CONTENT } from "@/lib/constants";
import type { SiteContentConfig } from "@/lib/types";

interface SiteContentManagerProps {
  initialContent: SiteContentConfig;
  onRefresh: () => Promise<void>;
}

type SectionKey =
  | "identity"
  | "hero"
  | "catalog"
  | "testimonials"
  | "blog"
  | "faq"
  | "footer";

export default function SiteContentManager({
  initialContent,
  onRefresh,
}: SiteContentManagerProps) {
  const supabase = createClient();

  const [content, setContent] = useState<SiteContentConfig>(initialContent);
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    identity: true,
    hero: true,
    catalog: false,
    testimonials: false,
    blog: false,
    faq: false,
    footer: false,
  });
  const [newPill, setNewPill] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setField = <K extends keyof SiteContentConfig>(key: K, value: SiteContentConfig[K]) => {
    setContent((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setErrorMsg("");

    try {
      const cleaned: SiteContentConfig = {
        ...content,
        heroTrustPills: content.heroTrustPills.map((p) => p.trim()).filter(Boolean),
      };

      const { error } = await supabase.from("store_settings").upsert(
        {
          key: "site_content",
          value: cleaned,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

      if (error) {
        setErrorMsg("Gagal menyimpan konten website: " + error.message);
        return;
      }

      setContent(cleaned);
      setSavedMsg("Semua perubahan teks website berhasil disimpan!");
      setTimeout(() => setSavedMsg(""), 3500);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!confirm("Kembalikan seluruh kalimat & kontak website ke pengaturan awal?")) return;
    setContent(DEFAULT_SITE_CONTENT);
    setSavedMsg("");
    setErrorMsg("");
  };

  const addPill = () => {
    const clean = newPill.trim();
    if (!clean) return;
    setContent((prev) => ({
      ...prev,
      heroTrustPills: [...prev.heroTrustPills, clean],
    }));
    setNewPill("");
  };

  const updatePill = (idx: number, val: string) => {
    setContent((prev) => {
      const next = [...prev.heroTrustPills];
      next[idx] = val;
      return { ...prev, heroTrustPills: next };
    });
  };

  const removePill = (idx: number) => {
    setContent((prev) => ({
      ...prev,
      heroTrustPills: prev.heroTrustPills.filter((_, i) => i !== idx),
    }));
  };

  const sections: {
    key: SectionKey;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    body: React.ReactNode;
  }[] = [
    {
      key: "identity",
      title: "Identitas, Navigasi & Kontak Toko",
      subtitle: "Nama brand, menu bar atas, WhatsApp, Instagram, dan TikTok.",
      icon: <Globe className="h-4 w-4 text-[#ffd31b]" />,
      body: (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Nama Brand Awal (Putih)
            <input
              type="text"
              value={content.brandPrefix}
              onChange={(e) => setField("brandPrefix", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Nama Brand Sorotan (Kuning)
            <input
              type="text"
              value={content.brandHighlight}
              onChange={(e) => setField("brandHighlight", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Tombol CTA Navbar
            <input
              type="text"
              value={content.navChatCta}
              onChange={(e) => setField("navChatCta", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Nomor WhatsApp Tampil
            <input
              type="text"
              value={content.whatsappDisplay}
              onChange={(e) => setField("whatsappDisplay", e.target.value)}
              placeholder="0858 1057 2020"
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Nomor WhatsApp Link (62...)
            <input
              type="text"
              value={content.whatsappIntl}
              onChange={(e) => setField("whatsappIntl", e.target.value)}
              placeholder="6285810572020"
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Menu 1 (Beranda)
            <input
              type="text"
              value={content.navHome}
              onChange={(e) => setField("navHome", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Menu 2 (Katalog Akun)
            <input
              type="text"
              value={content.navCatalog}
              onChange={(e) => setField("navCatalog", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Menu 3 (Jasa Joki)
            <input
              type="text"
              value={content.navJoki}
              onChange={(e) => setField("navJoki", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Menu 4 (Testimoni)
            <input
              type="text"
              value={content.navTestimonials}
              onChange={(e) => setField("navTestimonials", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Menu 5 (FAQ)
            <input
              type="text"
              value={content.navFaq}
              onChange={(e) => setField("navFaq", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Menu 6 (Blog)
            <input
              type="text"
              value={content.navBlog}
              onChange={(e) => setField("navBlog", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Instagram Handle
            <input
              type="text"
              value={content.instagramHandle}
              onChange={(e) => setField("instagramHandle", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Link URL Instagram
            <input
              type="url"
              value={content.instagramUrl}
              onChange={(e) => setField("instagramUrl", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            TikTok Handle
            <input
              type="text"
              value={content.tiktokHandle}
              onChange={(e) => setField("tiktokHandle", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Link URL TikTok
            <input
              type="url"
              value={content.tiktokUrl}
              onChange={(e) => setField("tiktokUrl", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
        </div>
      ),
    },
    {
      key: "hero",
      title: "Hero Section (Tampilan Paling Atas)",
      subtitle: "Badge trusted, judul besar 2 baris, deskripsi, poin keunggulan, dan teks 2 tombol utama.",
      icon: <Sparkles className="h-4 w-4 text-[#ffd31b]" />,
      body: (
        <div className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 sm:col-span-2">
              Badge Atas Hero (Disarankan 2-4 kata)
              <input
                type="text"
                value={content.heroBadge}
                onChange={(e) => setField("heroBadge", e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Judul Baris 1 (Putih)
              <input
                type="text"
                value={content.heroTitleLine1}
                onChange={(e) => setField("heroTitleLine1", e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Judul Baris 2 (Kuning)
              <input
                type="text"
                value={content.heroTitleLine2}
                onChange={(e) => setField("heroTitleLine2", e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 sm:col-span-2">
              Deskripsi Hero
              <textarea
                rows={3}
                value={content.heroDescription}
                onChange={(e) => setField("heroDescription", e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#090a0e] p-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Teks Tombol Utama (Kuning)
              <input
                type="text"
                value={content.heroPrimaryCta}
                onChange={(e) => setField("heroPrimaryCta", e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Teks Tombol Kedua (Gelap)
              <input
                type="text"
                value={content.heroSecondaryCta}
                onChange={(e) => setField("heroSecondaryCta", e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#090a0e] p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Poin Keunggulan (Trust Pills)
            </p>
            <p className="text-[11px] text-zinc-400">
              Tampil otomatis membungkus rapi pada layar HP maupun desktop.
            </p>
            <div className="mt-2.5 space-y-2">
              {content.heroTrustPills.map((pill, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={pill}
                    onChange={(e) => updatePill(idx, e.target.value)}
                    className="h-9 flex-1 rounded-lg border border-white/15 bg-[#121319] px-3 text-xs text-white outline-none focus:border-[#ffd31b]"
                  />
                  <button
                    type="button"
                    onClick={() => removePill(idx)}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-red-300 hover:bg-red-500 hover:text-white"
                    title="Hapus poin"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newPill}
                  onChange={(e) => setNewPill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addPill();
                    }
                  }}
                  placeholder="Tambah poin baru (mis. Fast Response)"
                  className="h-9 flex-1 rounded-lg border border-dashed border-white/20 bg-[#121319] px-3 text-xs text-white outline-none focus:border-[#ffd31b]"
                />
                <button
                  type="button"
                  onClick={addPill}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#ffd31b]/15 px-3 py-2 text-xs font-bold text-[#ffd31b] hover:bg-[#ffd31b] hover:text-black"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah
                </button>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "catalog",
      title: "Judul & Subjudul Section Katalog Akun",
      subtitle: "Eyebrow, judul katalog, keterangan bawah judul, dan teks tombol See All.",
      icon: <ShoppingBag className="h-4 w-4 text-[#ffd31b]" />,
      body: (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Teks Kecil Atas (Eyebrow)
            <input
              type="text"
              value={content.catalogEyebrow}
              onChange={(e) => setField("catalogEyebrow", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Teks Tombol Lihat Semua
            <input
              type="text"
              value={content.catalogSeeAllText}
              onChange={(e) => setField("catalogSeeAllText", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Judul Awal (Putih)
            <input
              type="text"
              value={content.catalogTitlePrefix}
              onChange={(e) => setField("catalogTitlePrefix", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Judul Sorotan (Kuning)
            <input
              type="text"
              value={content.catalogTitleHighlight}
              onChange={(e) => setField("catalogTitleHighlight", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 sm:col-span-2">
            Keterangan Subjudul Katalog
            <input
              type="text"
              value={content.catalogSubtitle}
              onChange={(e) => setField("catalogSubtitle", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
        </div>
      ),
    },
    {
      key: "testimonials",
      title: "Judul & Subjudul Section Testimoni",
      subtitle: "Atur kalimat pembuka galeri bukti transaksi dan ulasan pelanggan.",
      icon: <MessageSquareQuote className="h-4 w-4 text-[#ffd31b]" />,
      body: (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Teks Kecil Atas (Eyebrow)
            <input
              type="text"
              value={content.testimonialEyebrow}
              onChange={(e) => setField("testimonialEyebrow", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Judul Testimoni (Kuning)
            <input
              type="text"
              value={content.testimonialTitle}
              onChange={(e) => setField("testimonialTitle", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 sm:col-span-2">
            Keterangan Subjudul Testimoni
            <input
              type="text"
              value={content.testimonialSubtitle}
              onChange={(e) => setField("testimonialSubtitle", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
        </div>
      ),
    },
    {
      key: "blog",
      title: "Judul Section Blog",
      subtitle: "Atur judul bagian blog dan teks tombol ke halaman semua artikel.",
      icon: <BookOpen className="h-4 w-4 text-[#ffd31b]" />,
      body: (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Teks Kecil Atas (Eyebrow)
            <input
              type="text"
              value={content.blogEyebrow}
              onChange={(e) => setField("blogEyebrow", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Teks Tombol Lihat Semua Blog
            <input
              type="text"
              value={content.blogSeeAllText}
              onChange={(e) => setField("blogSeeAllText", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Judul Awal (Putih)
            <input
              type="text"
              value={content.blogTitlePrefix}
              onChange={(e) => setField("blogTitlePrefix", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Judul Sorotan (Kuning)
            <input
              type="text"
              value={content.blogTitleHighlight}
              onChange={(e) => setField("blogTitleHighlight", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
        </div>
      ),
    },
    {
      key: "faq",
      title: "Judul Section Pertanyaan Umum (FAQ)",
      subtitle: "Untuk isi pertanyaan & jawabannya bisa diatur langsung di tab FAQ.",
      icon: <HelpCircle className="h-4 w-4 text-[#ffd31b]" />,
      body: (
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Teks Kecil Atas (Eyebrow)
            <input
              type="text"
              value={content.faqEyebrow}
              onChange={(e) => setField("faqEyebrow", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Judul Awal (Putih)
            <input
              type="text"
              value={content.faqTitlePrefix}
              onChange={(e) => setField("faqTitlePrefix", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Judul Sorotan (Kuning)
            <input
              type="text"
              value={content.faqTitleHighlight}
              onChange={(e) => setField("faqTitleHighlight", e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
        </div>
      ),
    },
    {
      key: "footer",
      title: "Footer (Bagian Paling Bawah)",
      subtitle: "Deskripsi singkat toko, teks copyright, dan catatan disclaimer.",
      icon: <LayoutTemplate className="h-4 w-4 text-[#ffd31b]" />,
      body: (
        <div className="space-y-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Deskripsi Footer
            <textarea
              rows={2}
              value={content.footerDescription}
              onChange={(e) => setField("footerDescription", e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#090a0e] p-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Teks Copyright
              <input
                type="text"
                value={content.footerCopyright}
                onChange={(e) => setField("footerCopyright", e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Teks Disclaimer
              <input
                type="text"
                value={content.footerDisclaimer}
                onChange={(e) => setField("footerDisclaimer", e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
          </div>
        </div>
      ),
    },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display flex items-center gap-2 text-xl font-bold text-white sm:text-2xl">
            <Palette className="h-5 w-5 text-[#ffd31b]" />
            Kelola Konten &amp; Teks Website (CMS)
          </h2>
          <p className="text-xs text-zinc-400">
            Ubah seluruh kata-kata, badge, tombol, maupun info kontak tanpa merusak tampilan rapi di HP maupun desktop.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Default
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ffd31b] px-4 py-2 text-xs font-extrabold text-black hover:bg-[#ffe152] disabled:opacity-60 sm:text-sm"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan Perubahan
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {savedMsg}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      <div className="space-y-3">
        {sections.map((sec) => {
          const isOpen = openSections[sec.key];
          return (
            <div
              key={sec.key}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#121319]"
            >
              <button
                type="button"
                onClick={() => toggleSection(sec.key)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-white/[0.03] sm:px-5"
              >
                <div className="flex items-start gap-2.5 sm:items-center">
                  <span className="mt-0.5 shrink-0 sm:mt-0">{sec.icon}</span>
                  <div>
                    <h3 className="text-sm font-bold text-white sm:text-base">{sec.title}</h3>
                    <p className="text-[11px] text-zinc-400">{sec.subtitle}</p>
                  </div>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                    isOpen ? "rotate-180 text-[#ffd31b]" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-white/10 p-4 sm:p-5">{sec.body}</div>
              )}
            </div>
          );
        })}
      </div>
    </form>
  );
}
