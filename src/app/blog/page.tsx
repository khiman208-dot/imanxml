import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BlogListClient from "@/components/BlogListClient";
import { fetchBlogPosts } from "@/lib/data-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog & Panduan MLBB",
  description:
    "Artikel seputar jual beli akun MLBB aman, tips cek bind, cara joki rank, dan informasi terbaru dari IMANNNXML.",
};

export default async function BlogPage() {
  const posts = await fetchBlogPosts(false);

  return (
    <div className="min-h-screen bg-[#08090d] text-[#f7f7fa]">
      <Navbar />
      <main>
        <BlogListClient posts={posts} />
      </main>
      <Footer />
    </div>
  );
}
