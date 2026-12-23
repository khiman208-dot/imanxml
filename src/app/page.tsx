import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HomeClientShell from "@/components/HomeClientShell";
import {
  fetchAccounts,
  fetchBlogPosts,
  fetchShowcaseConfig,
  fetchTestimonials,
} from "@/lib/data-queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [accounts, testimonials, posts, showcaseConfig] = await Promise.all([
    fetchAccounts(),
    fetchTestimonials(false),
    fetchBlogPosts(false),
    fetchShowcaseConfig(),
  ]);

  return (
    <div className="min-h-screen bg-[#08090d] text-[#f7f7fa]">
      <Navbar />
      <main>
        <HomeClientShell
          accounts={accounts}
          testimonials={testimonials}
          posts={posts}
          showcaseConfig={showcaseConfig}
        />
      </main>
      <Footer />
    </div>
  );
}
