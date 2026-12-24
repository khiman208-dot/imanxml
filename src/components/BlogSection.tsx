import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { DEFAULT_SITE_CONTENT } from "@/lib/constants";
import type { BlogPostItem, SiteContentConfig } from "@/lib/types";

interface BlogSectionProps {
  posts: BlogPostItem[];
  siteContent?: SiteContentConfig;
}

export default function BlogSection({
  posts,
  siteContent = DEFAULT_SITE_CONTENT,
}: BlogSectionProps) {
  const previewPosts = posts.slice(0, 4);

  return (
    <section id="blog" className="mx-auto max-w-[1260px] px-3.5 py-9 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-[#ffd31b] sm:text-xs">
            <span className="slashes" aria-hidden="true" />
            <span>{siteContent.blogEyebrow}</span>
          </div>
          <h2 className="font-display mt-1.5 text-2xl font-extrabold text-white sm:text-4xl">
            <span className="skew-display">
              {siteContent.blogTitlePrefix ? `${siteContent.blogTitlePrefix} ` : ""}
              <span className="text-[#ffd31b]">{siteContent.blogTitleHighlight}</span>
            </span>
          </h2>
        </div>

        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#ffd31b]/50 bg-[#ffd31b]/10 px-3.5 py-2 text-xs font-bold text-[#ffd31b] transition hover:bg-[#ffd31b] hover:text-[#08090d] sm:px-4 sm:py-2.5 sm:text-sm"
        >
          {siteContent.blogSeeAllText}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {previewPosts.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-[#111218] p-8 text-center">
          <BookOpen className="mx-auto h-7 w-7 text-[#ffd31b]/70" />
          <p className="mt-2.5 text-sm font-bold text-white sm:text-base">
            Belum ada artikel blog dipublikasikan
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-5 lg:grid-cols-3">
          {previewPosts.slice(0, 3).map((post) => (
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
                  loading="lazy"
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
                <h3 className="mt-1.5 line-clamp-2 text-xs font-bold leading-snug text-white group-hover:text-[#ffd31b] sm:mt-2 sm:text-lg">
                  {post.title}
                </h3>
                <p className="mt-1.5 hidden line-clamp-2 text-sm text-zinc-400 sm:mt-2 sm:block">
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
    </section>
  );
}
