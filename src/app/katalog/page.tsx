import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CatalogExplorer from "@/components/CatalogExplorer";
import { fetchAccounts, fetchFlashSaleConfig, fetchSiteContent } from "@/lib/data-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Akun MLBB",
  description:
    "Daftar lengkap akun Mobile Legends siap beli di IMANNNXML. Filter berdasarkan harga, jumlah skin, skin impian, lane role, dan hero favorit.",
};

export default async function KatalogPage() {
  const [accounts, flashSale, siteContent] = await Promise.all([
    fetchAccounts(),
    fetchFlashSaleConfig(),
    fetchSiteContent(),
  ]);

  return (
    <div className="min-h-screen bg-[#08090d] text-[#f7f7fa]">
      <Navbar siteContent={siteContent} />
      <main>
        <div className="mx-auto max-w-[1260px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-[#ffd31b]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </div>
        <CatalogExplorer
          accounts={accounts}
          flashSale={flashSale}
          mode="full"
          siteContent={siteContent}
        />
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
