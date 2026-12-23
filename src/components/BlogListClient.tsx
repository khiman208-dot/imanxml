"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import type { BlogPostItem } from "@/lib/types";

export default function BlogListClient({ posts }: { posts: BlogPostItem[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");

  const categories = useMemo(() => {
    const set = new Set(posts.map((p) => p.category).filter(Boolean));
    return ["Semua", ...Array.from(set)];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== "Semua" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, query, category]);

  return (
    <div className="mx-auto max-w-[1260px] px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-[#ffd31b]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Beranda
      </Link>

      <div className="mt-5 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-[#ffd31b]">
            <span className="slashes" aria-hidden="true" />
            <span>Artikel &amp; Panduan MLBB</span>
          </div>
          <h1 className="font-display mt-2 text-4xl font-extrabold text-white sm:text-5xl">
            <span className="skew-display">
              IMANNNXML <span className="text-[#ffd31b]">BLOG</span>
            </span>
          </h1>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari artikel atau topik..."
            className="h-11 w-full rounded-xl border border-white/15 bg-[#121319] pl-10 pr-4 text-sm text-white outline-none focus:border-[#ffd31b]"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              category === cat
                ? "bg-[#ffd31b] text-black"
                : "border border-white/10 bg-[#121319] text-zinc-300 hover:border-[#ffd31b]/50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-white/15 bg-[#111218] p-10 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-[#ffd31b]/70" />
          <p className="mt-3 text-base font-bold text-white">Artikel tidak ditemukan</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-6 lg:grid-cols-3">
          {filtered.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#121319] transition hover:-translate-y-1 hover:border-[#ffd31b]/60 sm:rounded-2xl"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090a0e]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.thumbnail_url || "/images/heroes/lunox.webp"}
                  alt={post.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute left-2 top-2 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-[#ffd31b] backdrop-blur-sm sm:left-3 sm:top-3 sm:rounded-md sm:px-2.5 sm:text-[11px]">
                  {post.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-2.5 sm:p-5">
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-zinc-400 sm:gap-3 sm:text-xs">
                  <span>
                    {new Date(post.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="hidden items-center gap-1 sm:inline-flex">
                    <Clock className="h-3.5 w-3.5 text-[#ffd31b]" />
                    {post.reading_minutes} mnt baca
                  </span>
                </div>
                <h2 className="mt-1.5 line-clamp-2 text-xs font-bold leading-snug text-white group-hover:text-[#ffd31b] sm:mt-2 sm:text-lg">
                  {post.title}
                </h2>
                <p className="mt-1.5 hidden line-clamp-3 text-sm text-zinc-400 sm:mt-2 sm:block">
                  {post.excerpt}
                </p>
                <span className="mt-auto inline-flex items-center gap-1 pt-2.5 text-[10px] font-bold text-[#ffd31b] sm:gap-1.5 sm:pt-4 sm:text-xs">
                  Baca Artikel <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
