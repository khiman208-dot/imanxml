"use client";

import { useRef, useState } from "react";
import { Plus, Pencil, Trash2, Upload, Loader2, Check, X, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { uploadAdminImage } from "@/lib/admin-upload";
import { compressImageFile, formatBytes } from "@/lib/image-compress";
import RichBlogEditor from "@/components/admin/RichBlogEditor";
import type { BlogPostItem } from "@/lib/types";

interface BlogManagerProps {
  initialPosts: BlogPostItem[];
  onRefresh: () => Promise<void>;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

export default function BlogManager({ initialPosts, onRefresh }: BlogManagerProps) {
  const supabase = createClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Tips & Panduan");
  const [tagsText, setTagsText] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [published, setPublished] = useState(true);

  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [thumbInfo, setThumbInfo] = useState("");
  const [saving, setSaving] = useState(false);
  const thumbRef = useRef<HTMLInputElement | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("Tips & Panduan");
    setTagsText("");
    setExcerpt("");
    setThumbnailUrl("");
    setContentHtml("");
    setPublished(true);
    setThumbInfo("");
    setFormOpen(true);
  };

  const openEdit = (post: BlogPostItem) => {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setCategory(post.category);
    setTagsText((post.tags || []).join(", "));
    setExcerpt(post.excerpt);
    setThumbnailUrl(post.thumbnail_url);
    setContentHtml(post.content_html);
    setPublished(post.published);
    setThumbInfo("");
    setFormOpen(true);
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingThumb(true);
    setThumbInfo("");
    try {
      const res = await compressImageFile(file, {
        maxWidth: 1400,
        maxHeight: 900,
        quality: 0.84,
        mimeType: "image/webp",
      });
      const publicUrl = await uploadAdminImage("blog-images", "thumbs", res.file);
      setThumbnailUrl(publicUrl);
      setThumbInfo(
        `Thumbnail dikompres: ${formatBytes(res.originalBytes)} → ${formatBytes(
          res.compressedBytes
        )}`
      );
    } catch (err) {
      alert("Gagal upload thumbnail: " + (err instanceof Error ? err.message : "Error"));
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !contentHtml.trim()) {
      alert("Judul dan isi konten blog wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const plainWords = contentHtml.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
      const readingMinutes = Math.max(1, Math.ceil(plainWords / 180));
      const cleanSlug = slugify(slug || title) || `post-${Date.now()}`;
      const tags = tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title: title.trim(),
        slug: cleanSlug,
        category: category.trim() || "Tips & Panduan",
        tags,
        excerpt: excerpt.trim(),
        thumbnail_url: thumbnailUrl.trim(),
        content_html: contentHtml,
        reading_minutes: readingMinutes,
        published,
      };

      if (editingId) {
        const { error } = await supabase.from("blog_posts").update(payload).eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("blog_posts").insert(payload);
        if (error) throw error;
      }

      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      alert("Gagal menyimpan artikel: " + (err instanceof Error ? err.message : "Error"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus artikel blog ini?")) return;
    await supabase.from("blog_posts").delete().eq("id", id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Kelola Blog — Editor Artikel Profesional
          </h2>
          <p className="text-xs text-zinc-400">
            Thumbnail &amp; foto dalam artikel otomatis dikompres ke WebP agar hemat storage.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#ffd31b] px-4 py-2.5 text-sm font-bold text-black hover:bg-[#ffe152]"
        >
          <Plus className="h-4 w-4" />
          Tulis Artikel Baru
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#ffd31b]/35 bg-[#12131a] p-5 sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
            <h3 className="font-display text-xl font-bold text-[#ffd31b]">
              {editingId ? "Edit Artikel Blog" : "Buat Artikel Blog Baru"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Judul Artikel
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  if (!editingId) setSlug(slugify(val));
                }}
                required
                placeholder="Contoh: Tips Aman Transaksi Akun MLBB"
                className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Slug URL (/blog/slug)
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="tips-aman-transaksi-akun-mlbb"
                className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Kategori
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Tags (pisahkan koma)
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="MLBB, Monsep, Joki"
                className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="flex cursor-pointer items-center gap-3 self-end rounded-xl border border-white/15 bg-[#090a0e] px-4 py-2.5 text-sm font-semibold text-zinc-200">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-4 w-4 accent-[#ffd31b]"
              />
              Publikasikan Sekarang
            </label>
          </div>

          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
            Ringkasan / Excerpt
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Ringkasan singkat artikel yang tampil di kartu blog..."
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#090a0e] p-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          {/* Thumbnail Uploader */}
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
              Thumbnail Postingan (Auto Kompres WebP)
            </span>
            <input
              ref={thumbRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleThumbUpload}
              className="hidden"
            />
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                disabled={uploadingThumb}
                onClick={() => thumbRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#ffd31b]/50 bg-[#ffd31b]/10 px-4 py-2.5 text-xs font-bold text-[#ffd31b] hover:bg-[#ffd31b]/20"
              >
                {uploadingThumb ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                Upload Thumbnail Blog
              </button>
              {thumbInfo && <span className="text-xs text-emerald-300">{thumbInfo}</span>}
              {thumbnailUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumbnailUrl}
                  alt="Thumbnail"
                  className="h-14 w-24 rounded-lg border border-white/15 object-cover"
                />
              )}
            </div>
          </div>

          {/* Rich Blog Editor */}
          <div>
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-300">
              Isi Konten Blog (Tools Blog Profesional)
            </span>
            <RichBlogEditor
              key={editingId || "new-post"}
              value={contentHtml}
              onChange={setContentHtml}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-white/5"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploadingThumb}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ffd31b] px-5 py-2.5 text-sm font-extrabold text-black hover:bg-[#ffe152] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Simpan Artikel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-3">
        {initialPosts.map((post) => (
          <div
            key={post.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121319] p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.thumbnail_url || "/images/heroes/lunox.webp"}
                alt=""
                className="h-16 w-24 shrink-0 rounded-xl border border-white/10 object-cover"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded px-2 py-0.5 font-bold ${
                      post.published
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-zinc-700 text-zinc-300"
                    }`}
                  >
                    {post.published ? "Published" : "Draft"}
                  </span>
                  <span className="text-[#ffd31b]">{post.category}</span>
                  <span className="text-zinc-400">• {post.reading_minutes} mnt</span>
                </div>
                <p className="mt-1 font-bold text-white">{post.title}</p>
                <p className="text-xs text-zinc-400">/blog/{post.slug}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {post.published && (
                <a
                  href={`/blog/${post.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 hover:text-[#ffd31b]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Buka
                </a>
              )}
              <button
                type="button"
                onClick={() => openEdit(post)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-white hover:border-[#ffd31b] hover:text-[#ffd31b]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(post.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-500 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
