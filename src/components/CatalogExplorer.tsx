"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  ArrowRight,
  Sparkles,
  Tag,
  Lock,
  RotateCcw,
  Images,
  Zap,
} from "lucide-react";
import { DEFAULT_SITE_CONTENT, formatIdr } from "@/lib/constants";
import { mlbbData } from "@/lib/mlbb";
import { LANE_CATEGORIES, computeAccountPrice } from "@/lib/pricing";
import type { AccountItem, FlashSaleConfig, SiteContentConfig } from "@/lib/types";
import AccountDetailModal from "@/components/AccountDetailModal";

interface CatalogExplorerProps {
  accounts: AccountItem[];
  flashSale: FlashSaleConfig;
  mode: "home" | "full";
  siteContent?: SiteContentConfig;
}

const PRICE_PRESETS = [
  { id: "all", label: "Semua Harga", min: 0, max: Infinity },
  { id: "u300", label: "< Rp300rb", min: 0, max: 300000 },
  { id: "300-750", label: "Rp300rb – Rp750rb", min: 300000, max: 750000 },
  { id: "750-1500", label: "Rp750rb – Rp1,5jt", min: 750000, max: 1500000 },
  { id: "1500+", label: "> Rp1,5jt", min: 1500000, max: Infinity },
];

const SKIN_COUNT_PRESETS = [
  { label: "Semua Total Skin", min: 0 },
  { label: "50+ Skin", min: 50 },
  { label: "100+ Skin", min: 100 },
  { label: "200+ Skin", min: 200 },
  { label: "300+ Skin", min: 300 },
  { label: "400+ Skin", min: 400 },
];

export default function CatalogExplorer({
  accounts,
  flashSale,
  mode,
  siteContent = DEFAULT_SITE_CONTENT,
}: CatalogExplorerProps) {
  const [selectedAccount, setSelectedAccount] = useState<AccountItem | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [pricePreset, setPricePreset] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minSkins, setMinSkins] = useState(0);
  const [desiredSkin, setDesiredSkin] = useState("");
  const [desiredHero, setDesiredHero] = useState("");
  const [heroSkinPick, setHeroSkinPick] = useState("");
  const [laneFilter, setLaneFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "available">(
    mode === "home" ? "available" : "all"
  );
  const [sortBy, setSortBy] = useState<"newest" | "cheapest" | "expensive" | "most_skins">("newest");

  const activeHeroObj = useMemo(
    () => mlbbData.heroes.find((h) => h.name === desiredHero) || null,
    [desiredHero]
  );

  const skinSuggestions = useMemo(() => {
    const q = desiredSkin.trim().toLowerCase();
    const catMatches = mlbbData.categories.filter((c) => !q || c.toLowerCase().includes(q));
    const specificMatches = q
      ? mlbbData.skins
          .filter(
            (s) =>
              s.skin.toLowerCase().includes(q) ||
              s.hero.toLowerCase().includes(q) ||
              s.tag.toLowerCase().includes(q)
          )
          .slice(0, 18)
          .map((s) => s.id)
      : [];
    return [...new Set([...catMatches.slice(0, 12), ...specificMatches])];
  }, [desiredSkin]);

  const enriched = useMemo(() => {
    return accounts.map((acc) => ({
      account: acc,
      pricing: computeAccountPrice(
        acc.price,
        acc.discount_percent || 0,
        acc.status,
        flashSale
      ),
    }));
  }, [accounts, flashSale]);

  const filtered = useMemo(() => {
    const presetObj = PRICE_PRESETS.find((p) => p.id === pricePreset) || PRICE_PRESETS[0];
    const customMin = minPrice ? Number(minPrice.replace(/[^\d]/g, "")) : presetObj.min;
    const customMax = maxPrice ? Number(maxPrice.replace(/[^\d]/g, "")) : presetObj.max;

    const list = enriched.filter(({ account: acc, pricing }) => {
      if (statusFilter === "available" && acc.status !== "available") return false;
      if (pricing.finalPrice < customMin || pricing.finalPrice > customMax) return false;
      if (acc.total_skins < minSkins) return false;
      if (laneFilter && acc.lane_category !== laneFilter) return false;

      const haystack = [
        acc.title,
        acc.description,
        acc.rank,
        acc.lane_category,
        ...(acc.heroes || []),
        ...(acc.skins || []),
        ...(acc.skin_tiers || []),
      ]
        .join(" ")
        .toLowerCase();

      if (desiredSkin.trim()) {
        const q = desiredSkin.trim().toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (desiredHero) {
        const hq = desiredHero.toLowerCase();
        if (!haystack.includes(hq)) return false;
      }

      if (heroSkinPick) {
        const sq = heroSkinPick.toLowerCase();
        if (!haystack.includes(sq)) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === "cheapest") {
      sorted.sort((a, b) => a.pricing.finalPrice - b.pricing.finalPrice);
    } else if (sortBy === "expensive") {
      sorted.sort((a, b) => b.pricing.finalPrice - a.pricing.finalPrice);
    } else if (sortBy === "most_skins") {
      sorted.sort((a, b) => b.account.total_skins - a.account.total_skins);
    } else {
      sorted.sort(
        (a, b) => +new Date(b.account.created_at) - +new Date(a.account.created_at)
      );
    }

    return sorted;
  }, [
    enriched,
    statusFilter,
    pricePreset,
    minPrice,
    maxPrice,
    minSkins,
    laneFilter,
    desiredSkin,
    desiredHero,
    heroSkinPick,
    sortBy,
  ]);

  const displayed = mode === "home" ? filtered.slice(0, 6) : filtered;

  const resetFilters = () => {
    setPricePreset("all");
    setMinPrice("");
    setMaxPrice("");
    setMinSkins(0);
    setDesiredSkin("");
    setDesiredHero("");
    setHeroSkinPick("");
    setLaneFilter("");
    setStatusFilter(mode === "home" ? "available" : "all");
  };

  const hasActiveFilters =
    pricePreset !== "all" ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    minSkins > 0 ||
    Boolean(desiredSkin) ||
    Boolean(desiredHero) ||
    Boolean(heroSkinPick) ||
    Boolean(laneFilter);

  return (
    <section id="katalog" className="mx-auto max-w-[1260px] px-3.5 py-9 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-[#ffd31b] sm:text-xs">
            <span className="slashes" aria-hidden="true" />
            <span>{siteContent.catalogEyebrow}</span>
          </div>
          <h2 className="font-display mt-1.5 text-2xl font-extrabold text-white sm:text-4xl">
            <span className="skew-display">
              {siteContent.catalogTitlePrefix ? `${siteContent.catalogTitlePrefix} ` : ""}
              <span className="text-[#ffd31b]">{siteContent.catalogTitleHighlight}</span>
            </span>
          </h2>
          <p className="mt-1 break-words text-xs text-zinc-400 sm:text-sm">
            {siteContent.catalogSubtitle}
          </p>
        </div>

        {mode === "home" && (
          <Link
            href="/katalog"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#ffd31b]/50 bg-[#ffd31b]/10 px-3.5 py-2 text-xs font-bold text-[#ffd31b] transition hover:bg-[#ffd31b] hover:text-[#08090d] sm:px-4 sm:py-2.5 sm:text-sm"
          >
            {siteContent.catalogSeeAllText} ({accounts.length})
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {/* Flash Sale Banner when Active */}
      {flashSale.enabled && flashSale.percent > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/40 bg-gradient-to-r from-red-600/20 via-amber-500/15 to-red-600/15 px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-white sm:text-sm">
            <span className="inline-flex items-center gap-1 rounded-md bg-red-500 px-2 py-0.5 text-[11px] uppercase text-white">
              <Zap className="h-3.5 w-3.5 fill-white" />
              Flash Sale
            </span>
            <span>
              Diskon tambahan <span className="text-[#ffd31b]">{flashSale.percent}%</span> untuk
              semua akun <strong className="text-emerald-300">READY</strong> (compound dengan diskon
              basic)!
            </span>
          </div>
        </div>
      )}

      {/* Filter Panel — Collapsible on Mobile */}
      <div className="mt-4 rounded-2xl border border-white/10 bg-[#111218] p-3.5 sm:mt-5 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFilterOpen((v) => !v)}
            className="flex items-center gap-2 text-xs font-bold text-white sm:pointer-events-none sm:text-sm"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#ffd31b]" />
            <span>Filter Akun ({mlbbData.heroCount} Hero • {mlbbData.skinCount}+ Skin)</span>
            <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] text-[#ffd31b] sm:hidden">
              {mobileFilterOpen ? "Tutup" : "Buka Filter"}
            </span>
          </button>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:border-[#ffd31b]/50 hover:text-[#ffd31b]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
            <select
              aria-label="Urutkan akun"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-8 rounded-lg border border-white/15 bg-[#090a0e] px-2 text-xs font-semibold text-zinc-200 outline-none focus:border-[#ffd31b] sm:h-9 sm:px-2.5"
            >
              <option value="newest">Terbaru</option>
              <option value="cheapest">Termurah</option>
              <option value="expensive">Termahal</option>
              <option value="most_skins">Skin Terbanyak</option>
            </select>
          </div>
        </div>

        {/* Quick Lane Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={() => setLaneFilter("")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              laneFilter === ""
                ? "bg-[#ffd31b] text-black"
                : "border border-white/10 bg-white/5 text-zinc-300 hover:border-[#ffd31b]/40"
            }`}
          >
            Semua Lane
          </button>
          {LANE_CATEGORIES.map((lane) => (
            <button
              key={lane}
              type="button"
              onClick={() => setLaneFilter(laneFilter === lane ? "" : lane)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                laneFilter === lane
                  ? "bg-sky-400 text-black"
                  : "border border-white/10 bg-white/5 text-zinc-300 hover:border-sky-400/50"
              }`}
            >
              {lane}
            </button>
          ))}
        </div>

        <div className={`${mobileFilterOpen ? "mt-3.5 block" : "hidden"} border-t border-white/10 pt-3.5 sm:mt-3 sm:block`}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* 1. Harga Akun */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
                Harga Akun
              </label>
              <select
                value={pricePreset}
                onChange={(e) => {
                  setPricePreset(e.target.value);
                  setMinPrice("");
                  setMaxPrice("");
                }}
                className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm text-white outline-none focus:border-[#ffd31b]"
              >
                {PRICE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value.replace(/[^\d]/g, ""))}
                  placeholder="Min Rp"
                  className="h-8 rounded-lg border border-white/10 bg-[#090a0e] px-2.5 text-xs text-white outline-none focus:border-[#ffd31b]"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value.replace(/[^\d]/g, ""))}
                  placeholder="Max Rp"
                  className="h-8 rounded-lg border border-white/10 bg-[#090a0e] px-2.5 text-xs text-white outline-none focus:border-[#ffd31b]"
                />
              </div>
            </div>

            {/* 2. Total Skin */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
                Total Skin
              </label>
              <select
                value={minSkins}
                onChange={(e) => setMinSkins(Number(e.target.value))}
                className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm text-white outline-none focus:border-[#ffd31b]"
              >
                {SKIN_COUNT_PRESETS.map((s) => (
                  <option key={s.min} value={s.min}>
                    {s.label}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                value={minSkins || ""}
                onChange={(e) => setMinSkins(Math.max(0, Number(e.target.value) || 0))}
                placeholder="Atau ketik minimal skin (mis. 150)"
                className="mt-2 h-8 w-full rounded-lg border border-white/10 bg-[#090a0e] px-2.5 text-xs text-white outline-none focus:border-[#ffd31b]"
              />
            </div>

            {/* 3. Skin yang Diinginkan */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
                Skin yang Diinginkan
              </label>
              <div className="relative mt-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  list="mlbb-skin-datalist"
                  value={desiredSkin}
                  onChange={(e) => setDesiredSkin(e.target.value)}
                  placeholder="Legend, Collector, Shura, KOF..."
                  className="h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] pl-9 pr-3 text-sm text-white outline-none focus:border-[#ffd31b]"
                />
                <datalist id="mlbb-skin-datalist">
                  {skinSuggestions.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {["Legend", "Collector", "The Aspirants", "KOF", "Starlight"].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setDesiredSkin(desiredSkin === tag ? "" : tag)}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                      desiredSkin.toLowerCase() === tag.toLowerCase()
                        ? "bg-[#ffd31b] text-black"
                        : "bg-white/5 text-zinc-300 hover:bg-white/10"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Skin dari Hero yang Diinginkan */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
                Skin dari Hero yang Diinginkan
              </label>
              <select
                value={desiredHero}
                onChange={(e) => {
                  setDesiredHero(e.target.value);
                  setHeroSkinPick("");
                }}
                className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm text-white outline-none focus:border-[#ffd31b]"
              >
                <option value="">Semua Hero ({mlbbData.heroCount} Hero)</option>
                {mlbbData.heroes.map((h) => (
                  <option key={h.name} value={h.name}>
                    {h.name} {h.role ? `(${h.role})` : ""} — {h.skins.length} Skin
                  </option>
                ))}
              </select>

              <select
                disabled={!activeHeroObj}
                value={heroSkinPick}
                onChange={(e) => setHeroSkinPick(e.target.value)}
                className="mt-2 h-8 w-full rounded-lg border border-white/10 bg-[#090a0e] px-2.5 text-xs text-white outline-none focus:border-[#ffd31b] disabled:opacity-50"
              >
                <option value="">
                  {activeHeroObj
                    ? `Semua Skin ${activeHeroObj.name} (${activeHeroObj.skins.length})`
                    : "Pilih hero dulu untuk filter skinnya"}
                </option>
                {activeHeroObj?.skins.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name} ({s.tag || s.tier})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {mode === "full" && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3 text-xs">
              <span className="text-zinc-400">Status stok:</span>
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`rounded-lg px-3 py-1 font-semibold ${
                  statusFilter === "all" ? "bg-[#ffd31b] text-black" : "bg-white/5 text-zinc-300"
                }`}
              >
                Semua ({accounts.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("available")}
                className={`rounded-lg px-3 py-1 font-semibold ${
                  statusFilter === "available"
                    ? "bg-emerald-400 text-black"
                    : "bg-white/5 text-zinc-300"
                }`}
              >
                Tersedia ({accounts.filter((a) => a.status === "available").length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results Grid (2 per row on mobile) */}
      {displayed.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-white/15 bg-[#101116] p-10 text-center">
          <p className="text-base font-bold text-white">Belum ada akun yang cocok dengan filter ini</p>
          <p className="mt-1 text-sm text-zinc-400">
            Coba reset filter atau hubungi admin untuk Jasa Cari Akun sesuai bujetmu.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-xl bg-[#ffd31b] px-4 py-2 text-sm font-bold text-black hover:bg-[#ffe152]"
            >
              Tampilkan Semua Akun
            </button>
          )}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-5 lg:grid-cols-3">
          {displayed.map(({ account: acc, pricing }) => {
            const thumb = acc.images?.[0] || "/images/heroes/hayabusa.webp";
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => setSelectedAccount(acc)}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#121319] text-left transition duration-200 hover:-translate-y-1 hover:border-[#ffd31b]/60 hover:shadow-xl hover:shadow-black/50 sm:rounded-2xl"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#090a0e]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb}
                    alt={acc.title}
                    loading="lazy"
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121319]/85 via-transparent to-black/25" />

                  {/* Top Left Badges: Code + READY + Lane Category */}
                  <div className="absolute left-1.5 top-1.5 right-1.5 flex flex-wrap items-center gap-1 sm:left-3 sm:top-3 sm:right-3 sm:gap-1.5">
                    <span className="rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-[#ffd31b] backdrop-blur-sm sm:rounded-md sm:px-2 sm:text-[11px]">
                      {acc.code}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-bold backdrop-blur-sm sm:rounded-md sm:px-2 sm:text-[11px] ${
                        acc.status === "available"
                          ? "bg-emerald-500/85 text-black"
                          : acc.status === "booked"
                          ? "bg-amber-400/90 text-black"
                          : "bg-red-500/90 text-white"
                      }`}
                    >
                      {acc.status === "available"
                        ? "READY"
                        : acc.status === "booked"
                        ? "BOOKED"
                        : "SOLD"}
                    </span>
                    {acc.lane_category && (
                      <span className="rounded bg-sky-500/90 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-black backdrop-blur-sm sm:rounded-md sm:px-2 sm:text-[11px]">
                        {acc.lane_category}
                      </span>
                    )}
                  </div>

                  {/* Discount Badge (Bottom Left) */}
                  {pricing.hasDiscount && (
                    <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-0.5 rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow sm:bottom-2.5 sm:left-3 sm:rounded-md sm:px-2 sm:text-[11px]">
                      {pricing.isFlashApplied && <Zap className="h-2.5 w-2.5 fill-white sm:h-3 sm:w-3" />}
                      -{pricing.totalDiscount}%
                    </span>
                  )}

                  {acc.images?.length > 1 && (
                    <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-semibold text-zinc-200 backdrop-blur-sm sm:bottom-2.5 sm:right-3 sm:rounded-md sm:px-2 sm:text-[11px]">
                      <Images className="h-2.5 w-2.5 text-[#ffd31b] sm:h-3 sm:w-3" />
                      {acc.images.length}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-2.5 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-1 sm:gap-2">
                    <div>
                      {pricing.hasDiscount && (
                        <p className="text-[10px] font-semibold text-zinc-400 line-through sm:text-xs">
                          {formatIdr(pricing.originalPrice)}
                        </p>
                      )}
                      <p className="font-display text-lg font-extrabold leading-none text-[#ffd31b] sm:text-2xl">
                        {formatIdr(pricing.finalPrice)}
                      </p>
                    </div>
                    {acc.negotiable ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300 sm:gap-1 sm:px-2.5 sm:text-[11px]">
                        <Tag className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                        Nego
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-zinc-300 sm:gap-1 sm:px-2.5 sm:text-[11px]">
                        <Lock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                        Pas
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 line-clamp-2 text-xs font-bold leading-snug text-white group-hover:text-[#ffd31b] sm:mt-2 sm:text-base">
                    {acc.title}
                  </h3>

                  <div className="mt-2 flex flex-wrap gap-1 text-[10px] text-zinc-300 sm:mt-3 sm:gap-1.5 sm:text-xs">
                    <span className="max-w-full truncate rounded border border-white/10 bg-white/5 px-1.5 py-0.5 sm:rounded-md sm:px-2">
                      {acc.rank}
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 sm:gap-1 sm:rounded-md sm:px-2">
                      <Sparkles className="h-2.5 w-2.5 text-[#ffd31b] sm:h-3 sm:w-3" />
                      {acc.total_skins} Skin
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {mode === "home" && filtered.length > 6 && (
        <div className="mt-8 text-center">
          <Link
            href="/katalog"
            className="inline-flex items-center gap-2 rounded-xl bg-[#ffd31b] px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-[#08090d] transition hover:bg-[#ffe152]"
          >
            See All ({filtered.length} Akun Tersedia)
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      <AccountDetailModal
        account={selectedAccount}
        flashSale={flashSale}
        whatsappIntl={siteContent.whatsappIntl}
        whatsappDisplay={siteContent.whatsappDisplay}
        onClose={() => setSelectedAccount(null)}
      />
    </section>
  );
}
