import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-[#08090d] text-[#f7f7fa]">
      <Navbar />
      <main>
        <AdminDashboard />
      </main>
      <Footer />
    </div>
  );
}
