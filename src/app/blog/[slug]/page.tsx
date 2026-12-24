import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Tag } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { fetchBlogPostBySlug, fetchSiteContent } from "@/lib/data-queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchBlogPostBySlug(slug);
  if (!post) return { title: "Artikel Tidak Ditemukan" };

  return {
    title: post.title,
    description: post.excerpt || post.title,
    openGraph: {
      title: post.title,
      description: post.excerpt || post.title,
      type: "article",
      images: post.thumbnail_url ? [{ url: post.thumbnail_url }] : [],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, siteContent] = await Promise.all([
    fetchBlogPostBySlug(slug),
    fetchSiteContent(),
  ]);

  if (!post) notFound();

  return (
    <div className="min-h-screen bg-[#08090d] text-[#f7f7fa]">
      <Navbar siteContent={siteContent} />
      <main className="mx-auto max-w-[860px] px-4 py-10 sm:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-[#ffd31b]"
        >
          <ArrowLeft className="h-4 w-4" />
          Semua Artikel Blog
        </Link>

        <article className="mt-6">
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            <span className="rounded-md bg-[#ffd31b]/15 px-2.5 py-1 font-bold text-[#ffd31b]">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(post.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#ffd31b]" />
              {post.reading_minutes} menit baca
            </span>
          </div>

          <h1 className="font-display mt-4 text-3xl font-extrabold leading-tight text-white sm:text-5xl">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-4 text-base leading-relaxed text-zinc-300 sm:text-lg">
              {post.excerpt}
            </p>
          )}

          {post.thumbnail_url && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#121319]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.thumbnail_url}
                alt={post.title}
                className="max-h-[460px] w-full object-cover"
              />
            </div>
          )}

          <div
            className="blog-prose mt-8"
            dangerouslySetInnerHTML={{ __html: post.content_html }}
          />

          {post.tags && post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-white/10 pt-6">
              <Tag className="h-4 w-4 text-[#ffd31b]" />
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </article>
      </main>
      <Footer />
    </div>
  );
}
