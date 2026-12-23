"use client";

import { useState } from "react";
import HeroSection from "@/components/HeroSection";
import CatalogExplorer from "@/components/CatalogExplorer";
import JasaPostingSection from "@/components/JasaPostingSection";
import JokiSection from "@/components/JokiSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import BlogSection from "@/components/BlogSection";
import FaqSection from "@/components/FaqSection";
import TradeModal, { type TradeTab } from "@/components/TradeModal";
import type { AccountItem, BlogPostItem, TestimonialItem } from "@/lib/types";

interface HomeClientShellProps {
  accounts: AccountItem[];
  testimonials: TestimonialItem[];
  posts: BlogPostItem[];
}

export default function HomeClientShell({
  accounts,
  testimonials,
  posts,
}: HomeClientShellProps) {
  const [tradeOpen, setTradeOpen] = useState(false);
  const [tradeTab, setTradeTab] = useState<TradeTab>("buy");

  const handleOpenTrade = (tab: TradeTab) => {
    setTradeTab(tab);
    setTradeOpen(true);
  };

  return (
    <>
      <HeroSection onOpenTrade={handleOpenTrade} />
      <CatalogExplorer accounts={accounts} mode="home" />
      <JasaPostingSection onOpenTrade={handleOpenTrade} />
      <JokiSection />
      <TestimonialsSection testimonials={testimonials} />
      <BlogSection posts={posts} />
      <FaqSection />
      <TradeModal
        open={tradeOpen}
        initialTab={tradeTab}
        onClose={() => setTradeOpen(false)}
      />
    </>
  );
}
