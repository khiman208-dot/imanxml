"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  LogOut,
  ShoppingBag,
  MessageSquareQuote,
  BookOpen,
  Inbox,
  HelpCircle,
  Swords,
  Palette,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  DEFAULT_FAQ_ITEMS,
  DEFAULT_JOKI_CONFIG,
  DEFAULT_SITE_CONTENT,
  normalizeFaqList,
  normalizeJokiConfig,
  normalizeSiteContent,
} from "@/lib/constants";
import CatalogManager from "@/components/admin/CatalogManager";
import TestimonialManager from "@/components/admin/TestimonialManager";
import BlogManager from "@/components/admin/BlogManager";
import FaqManager from "@/components/admin/FaqManager";
import JokiManager from "@/components/admin/JokiManager";
import SiteContentManager from "@/components/admin/SiteContentManager";
import OffersViewer from "@/components/admin/OffersViewer";
import type {
  AccountItem,
  BlogPostItem,
  FaqItem,
  FlashSaleConfig,
  JokiConfig,
  SellOfferItem,
  SiteContentConfig,
  TestimonialItem,
} from "@/lib/types";

type AdminTab = "catalog" | "joki" | "content" | "testimonials" | "blog" | "faq" | "offers";

export default function AdminDashboard() {
  const supabase = createClient();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Login / Setup form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Dashboard data
  const [tab, setTab] = useState<AdminTab>("catalog");
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [offers, setOffers] = useState<SellOfferItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQ_ITEMS);
  const [jokiConfig, setJokiConfig] = useState<JokiConfig>(DEFAULT_JOKI_CONFIG);
  const [siteContent, setSiteContent] = useState<SiteContentConfig>(DEFAULT_SITE_CONTENT);
  const [flashSale, setFlashSale] = useState<FlashSaleConfig>({
    enabled: false,
    percent: 15,
  });

  const loadAllData = useCallback(async () => {
    const [accRes, testRes, blogRes, offRes, setRes, faqRes, jokiRes, contentRes] =
      await Promise.all([
        supabase.from("accounts").select("*").order("created_at", { ascending: false }),
        supabase
          .from("testimonials")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false }),
        supabase.from("blog_posts").select("*").order("created_at", { ascending: false }),
        supabase.from("sell_offers").select("*").order("created_at", { ascending: false }),
        supabase
          .from("store_settings")
          .select("value")
          .eq("key", "flash_sale")
          .maybeSingle(),
        supabase
          .from("store_settings")
          .select("value")
          .eq("key", "faq_items")
          .maybeSingle(),
        supabase
          .from("store_settings")
          .select("value")
          .eq("key", "joki_config")
          .maybeSingle(),
        supabase
          .from("store_settings")
          .select("value")
          .eq("key", "site_content")
          .maybeSingle(),
      ]);

    if (accRes.data) setAccounts(accRes.data as AccountItem[]);
    if (testRes.data) setTestimonials(testRes.data as TestimonialItem[]);
    if (blogRes.data) setPosts(blogRes.data as BlogPostItem[]);
    if (offRes.data) setOffers(offRes.data as SellOfferItem[]);
    if (faqRes.data?.value) {
      setFaqs(normalizeFaqList(faqRes.data.value));
    } else {
      setFaqs(DEFAULT_FAQ_ITEMS);
    }
    if (jokiRes.data?.value) {
      setJokiConfig(normalizeJokiConfig(jokiRes.data.value));
    } else {
      setJokiConfig(DEFAULT_JOKI_CONFIG);
    }
    if (contentRes.data?.value) {
      setSiteContent(normalizeSiteContent(contentRes.data.value));
    } else {
      setSiteContent(DEFAULT_SITE_CONTENT);
    }
    if (setRes.data?.value) {
      const val = setRes.data.value as Partial<FlashSaleConfig>;
      setFlashSale({
        enabled: Boolean(val.enabled),
        percent:
          typeof val.percent === "number" && val.percent >= 1 && val.percent <= 95
            ? Math.round(val.percent * 10) / 10
            : 15,
      });
    }
  }, [supabase]);

  useEffect(() => {
    let mounted = true;
    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!mounted) return;

      if (user) {
        setUserEmail(user.email || "Admin");
        await loadAllData();
      } else {
        const res = await fetch("/api/admin/bootstrap").then((r) => r.json()).catch(() => ({}));
        if (mounted && res.needsSetup) setNeedsSetup(true);
      }
      if (mounted) setCheckingAuth(false);
    }
    init();
    return () => {
      mounted = false;
    };
  }, [supabase, loadAllData]);

  const normalizeAdminEmail = (raw: string) => {
    const clean = raw.trim().toLowerCase();
    return clean.includes("@") ? clean : `${clean}@imanxml.store`;
  };

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const targetEmail = normalizeAdminEmail(email);
      const res = await fetch("/api/admin/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal membuat admin");

      const { data, error } = await supabase.auth.signInWithPassword({
        email: targetEmail,
        password,
      });
      if (error) throw error;
      setNeedsSetup(false);
      setUserEmail(data.user.email || targetEmail);
      await loadAllData();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Gagal setup admin");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const targetEmail = normalizeAdminEmail(email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: targetEmail,
        password,
      });
      if (error) throw error;
      setUserEmail(data.user.email || targetEmail);
      await loadAllData();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "ID atau password salah");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserEmail(null);
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#ffd31b]" />
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-[#ffd31b]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Toko
        </Link>

        <div className="mt-6 rounded-2xl border border-white/15 bg-[#121319] p-6 shadow-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffd31b]/15 text-[#ffd31b]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">
                {needsSetup ? "Buat Akun Admin Pertama" : "Login Panel Admin"}
              </h1>
              <p className="text-xs text-zinc-400">
                {needsSetup
                  ? "Registrasi satu kali untuk mengunci panel admin IMANNNXML."
                  : "Masuk dengan email & password Supabase Auth."}
              </p>
            </div>
          </div>

          <form
            onSubmit={needsSetup ? handleSetupAdmin : handleLogin}
            className="mt-6 space-y-4"
          >
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
              ID Admin
              <input
                type="text"
                required
                autoCapitalize="none"
                autoCorrect="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="iman"
                className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
              Password {needsSetup ? "(Min. 8 karakter)" : ""}
              <input
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            {authError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ffd31b] py-3 text-sm font-extrabold text-black hover:bg-[#ffe152] disabled:opacity-60"
            >
              {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {needsSetup ? "Buat Admin & Masuk" : "Masuk ke Panel Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; count: number; icon: React.ReactNode }[] = [
    {
      id: "catalog",
      label: "Katalog Akun",
      count: accounts.length,
      icon: <ShoppingBag className="h-4 w-4" />,
    },
    {
      id: "joki",
      label: "Jasa Joki",
      count: jokiConfig.tiers.length,
      icon: <Swords className="h-4 w-4" />,
    },
    {
      id: "content",
      label: "Konten Web",
      count: 7,
      icon: <Palette className="h-4 w-4" />,
    },
    {
      id: "testimonials",
      label: "Testimoni",
      count: testimonials.length,
      icon: <MessageSquareQuote className="h-4 w-4" />,
    },
    {
      id: "blog",
      label: "Blog",
      count: posts.length,
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      id: "faq",
      label: "FAQ",
      count: faqs.length,
      icon: <HelpCircle className="h-4 w-4" />,
    },
    {
      id: "offers",
      label: "Tawaran Masuk",
      count: offers.length,
      icon: <Inbox className="h-4 w-4" />,
    },
  ];

  return (
    <div className="mx-auto max-w-[1260px] px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 sm:pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ffd31b] sm:text-xs">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Panel • imanxml.store
          </span>
          <h1 className="font-display mt-0.5 text-2xl font-extrabold text-white sm:text-3xl">
            Kelola Toko
          </h1>
          <p className="text-[11px] text-zinc-400 sm:text-xs">
            Login: {userEmail?.endsWith("@imanxml.store") ? userEmail.split("@")[0] : userEmail}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-200 hover:border-[#ffd31b] hover:text-[#ffd31b]"
          >
            Lihat Web
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-200 hover:bg-red-500 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </div>

      {/* Tabs - Compact horizontal scroll on mobile */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1 sm:mt-5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
              tab === t.id
                ? "bg-[#ffd31b] text-black"
                : "border border-white/10 bg-[#121319] text-zinc-300 hover:border-[#ffd31b]/50"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[11px] ${
                tab === t.id ? "bg-black/15 text-black" : "bg-white/10 text-zinc-300"
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 sm:mt-6">
        {tab === "catalog" && (
          <CatalogManager
            initialAccounts={accounts}
            flashSale={flashSale}
            onRefresh={loadAllData}
          />
        )}
        {tab === "joki" && (
          <JokiManager initialConfig={jokiConfig} onRefresh={loadAllData} />
        )}
        {tab === "content" && (
          <SiteContentManager initialContent={siteContent} onRefresh={loadAllData} />
        )}
        {tab === "testimonials" && (
          <TestimonialManager initialItems={testimonials} onRefresh={loadAllData} />
        )}
        {tab === "blog" && <BlogManager initialPosts={posts} onRefresh={loadAllData} />}
        {tab === "faq" && <FaqManager initialFaqs={faqs} onRefresh={loadAllData} />}
        {tab === "offers" && <OffersViewer offers={offers} onRefresh={loadAllData} />}
      </div>
    </div>
  );
}
