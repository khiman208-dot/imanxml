import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HomeClientShell from "@/components/HomeClientShell";
import {
  fetchAccounts,
  fetchBlogPosts,
  fetchFaqItems,
  fetchFlashSaleConfig,
  fetchJokiConfig,
  fetchSiteContent,
  fetchTestimonials,
} from "@/lib/data-queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [accounts, testimonials, posts, flashSale, faqs, jokiConfig, siteContent] =
    await Promise.all([
      fetchAccounts(),
      fetchTestimonials(false),
      fetchBlogPosts(false),
      fetchFlashSaleConfig(),
      fetchFaqItems(),
      fetchJokiConfig(),
      fetchSiteContent(),
    ]);

  return (
    <div className="min-h-screen bg-[#08090d] text-[#f7f7fa]">
      <Navbar siteContent={siteContent} />
      <main>
        <HomeClientShell
          accounts={accounts}
          testimonials={testimonials}
          posts={posts}
          flashSale={flashSale}
          faqs={faqs}
          jokiConfig={jokiConfig}
          siteContent={siteContent}
        />
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
