import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HomeClientShell from "@/components/HomeClientShell";
import { fetchAccounts, fetchBlogPosts, fetchTestimonials } from "@/lib/data-queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [accounts, testimonials, posts] = await Promise.all([
    fetchAccounts(),
    fetchTestimonials(false),
    fetchBlogPosts(false),
  ]);

  return (
    <div className="min-h-screen bg-[#08090d] text-[#f7f7fa]">
      <Navbar />
      <main>
        <HomeClientShell accounts={accounts} testimonials={testimonials} posts={posts} />
      </main>
      <Footer />
    </div>
  );
}
