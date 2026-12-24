"use client";

import { useState } from "react";
import HeroSection from "@/components/HeroSection";
import CatalogExplorer from "@/components/CatalogExplorer";
import JokiSection from "@/components/JokiSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import BlogSection from "@/components/BlogSection";
import FaqSection from "@/components/FaqSection";
import TradeModal, { type TradeTab } from "@/components/TradeModal";
import type {
  AccountItem,
  BlogPostItem,
  FaqItem,
  FlashSaleConfig,
  JokiConfig,
  SiteContentConfig,
  TestimonialItem,
} from "@/lib/types";

interface HomeClientShellProps {
  accounts: AccountItem[];
  testimonials: TestimonialItem[];
  posts: BlogPostItem[];
  flashSale: FlashSaleConfig;
  faqs: FaqItem[];
  jokiConfig: JokiConfig;
  siteContent: SiteContentConfig;
}

export default function HomeClientShell({
  accounts,
  testimonials,
  posts,
  flashSale,
  faqs,
  jokiConfig,
  siteContent,
}: HomeClientShellProps) {
  const [tradeOpen, setTradeOpen] = useState(false);
  const [tradeTab, setTradeTab] = useState<TradeTab>("buy");

  const handleOpenTrade = (tab: TradeTab) => {
    setTradeTab(tab);
    setTradeOpen(true);
  };

  return (
    <>
      <HeroSection onOpenTrade={handleOpenTrade} siteContent={siteContent} />
      <CatalogExplorer
        accounts={accounts}
        flashSale={flashSale}
        mode="home"
        siteContent={siteContent}
      />
      <JokiSection jokiConfig={jokiConfig} whatsappIntl={siteContent.whatsappIntl} />
      <TestimonialsSection testimonials={testimonials} siteContent={siteContent} />
      <BlogSection posts={posts} siteContent={siteContent} />
      <FaqSection faqs={faqs} siteContent={siteContent} />
      <TradeModal
        open={tradeOpen}
        initialTab={tradeTab}
        whatsappIntl={siteContent.whatsappIntl}
        whatsappDisplay={siteContent.whatsappDisplay}
        onClose={() => setTradeOpen(false)}
      />
    </>
  );
}
