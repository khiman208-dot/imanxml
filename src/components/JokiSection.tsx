"use client";

import { useMemo, useState } from "react";
import { Swords, Star, MessageCircle, Calculator } from "lucide-react";
import { DEFAULT_JOKI_CONFIG, buildWaUrl, formatIdr } from "@/lib/constants";
import type { JokiConfig, JokiTierKey } from "@/lib/types";

interface RankNode {
  label: string;
  group: string;
  tierKey: JokiTierKey | "early";
  offset: number;
  min: number;
  max: number;
}

const TIERS: [string, JokiTierKey | "early", number, number][] = [
  ["Warrior", "early", 3, 3],
  ["Elite", "early", 3, 4],
  ["Master", "early", 4, 4],
  ["Grandmaster", "grandmaster", 5, 5],
  ["Epic", "epic", 5, 5],
  ["Legend", "legend", 5, 5],
];

const MYTHIC_BANDS: [string, number, number][] = [
  ["Mythic", 0, 24],
  ["Mythical Honor", 25, 49],
  ["Mythical Glory", 50, 99],
  ["Mythical Immortal", 100, 9999],
];

const ROMAN = ["", "I", "II", "III", "IV", "V"];

function buildRanks(): RankNode[] {
  const list: RankNode[] = [];
  let offset = 0;
  for (const [name, tierKey, divs, cap] of TIERS) {
    for (let d = divs; d >= 1; d--) {
      list.push({
        label: `${name} ${ROMAN[d]}`,
        group: name,
        tierKey,
        offset,
        min: 0,
        max: cap,
      });
      offset += cap;
    }
  }
  for (const [label, min, max] of MYTHIC_BANDS) {
    list.push({
      label,
      group: "Mythic & Seterusnya",
      tierKey: "mythic",
      offset,
      min,
      max,
    });
  }
  return list;
}

const ALL_RANKS = buildRanks();
const MYTHIC_START_OFFSET = ALL_RANKS.find((r) => r.label === "Mythic")!.offset;

function estimateSegmentedPrice(
  startAbs: number,
  endAbs: number,
  rates: Record<JokiTierKey | "early", number>
): number {
  let total = 0;
  for (let s = startAbs; s < endAbs; s++) {
    if (s < MYTHIC_START_OFFSET) {
      const node = ALL_RANKS.find(
        (r) => r.group !== "Mythic & Seterusnya" && s >= r.offset && s < r.offset + r.max
      );
      total += node ? rates[node.tierKey] : rates.early;
    } else {
      const mStar = s - MYTHIC_START_OFFSET;
      if (mStar < 25) total += rates.mythic;
      else if (mStar < 50) total += rates.honor;
      else if (mStar < 100) total += rates.glory;
      else total += rates.immortal;
    }
  }
  return total;
}

interface JokiSectionProps {
  jokiConfig?: JokiConfig;
  whatsappIntl?: string;
}

export default function JokiSection({
  jokiConfig = DEFAULT_JOKI_CONFIG,
  whatsappIntl,
}: JokiSectionProps) {
  const epicVIdx = ALL_RANKS.findIndex((r) => r.label === "Epic V");
  const legendVIdx = ALL_RANKS.findIndex((r) => r.label === "Legend V");

  const [fromIdx, setFromIdx] = useState(epicVIdx >= 0 ? epicVIdx : 0);
  const [fromStar, setFromStar] = useState(1);
  const [toIdx, setToIdx] = useState(legendVIdx >= 0 ? legendVIdx : 1);
  const [toStar, setToStar] = useState(1);

  const fromRank = ALL_RANKS[fromIdx];
  const toRank = ALL_RANKS[toIdx];

  const rateMap = useMemo(() => {
    const byId = new Map(jokiConfig.tiers.map((t) => [t.id, t.rate]));
    return {
      early: jokiConfig.earlyRankRate,
      grandmaster: byId.get("grandmaster") ?? 4000,
      epic: byId.get("epic") ?? 6000,
      legend: byId.get("legend") ?? 8000,
      mythic: byId.get("mythic") ?? 10000,
      honor: byId.get("honor") ?? 4000,
      glory: byId.get("glory") ?? 6000,
      immortal: byId.get("immortal") ?? 8000,
    } satisfies Record<JokiTierKey | "early", number>;
  }, [jokiConfig]);

  const calc = useMemo(() => {
    if (
      !Number.isInteger(fromStar) ||
      fromStar < fromRank.min ||
      fromStar > fromRank.max
    ) {
      return {
        error: `Isi bintang sekarang antara ${fromRank.min}–${fromRank.max} untuk ${fromRank.label}.`,
      };
    }
    if (!Number.isInteger(toStar) || toStar < toRank.min || toStar > toRank.max) {
      return {
        error: `Isi target bintang antara ${toRank.min}–${toRank.max} untuk ${toRank.label}.`,
      };
    }
    const startAbs = fromRank.offset + fromStar;
    const endAbs = toRank.offset + toStar;
    const needed = endAbs - startAbs;

    if (needed <= 0) {
      return {
        error:
          needed === 0
            ? "Target bintang sama dengan posisi sekarang. Pilih target yang lebih tinggi."
            : "Target rank harus lebih tinggi dari rank saat ini.",
      };
    }

    const estimatedCost = estimateSegmentedPrice(startAbs, endAbs, rateMap);
    return { needed, estimatedCost, error: "" };
  }, [fromRank, toRank, fromStar, toStar, rateMap]);

  const groupedRanks = useMemo(() => {
    const map = new Map<string, { rank: RankNode; index: number }[]>();
    ALL_RANKS.forEach((rank, index) => {
      if (!map.has(rank.group)) map.set(rank.group, []);
      map.get(rank.group)!.push({ rank, index });
    });
    return [...map.entries()];
  }, []);

  const orderMsg = calc.error
    ? "Halo Admin imannnxml, saya mau tanya pricelist dan estimasi Joki Ranked MLBB."
    : [
        "Halo Admin imannnxml, saya mau ORDER JOKI RANKED MLBB.",
        `Rank sekarang: ${fromRank.label} (${fromStar} bintang)`,
        `Target rank: ${toRank.label} (${toStar} bintang)`,
        `Selisih: ${calc.needed} bintang`,
        `Estimasi biaya kalkulator: ${formatIdr(calc.estimatedCost || 0)}`,
        "Mohon konfirmasi tarif & jadwal pengerjaannya min.",
      ].join("\n");

  return (
    <section id="joki" className="mx-auto max-w-[1260px] px-3.5 py-9 sm:px-6 sm:py-12 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111218] p-4 sm:rounded-3xl sm:p-8 lg:p-10">
        {/* Background artwork */}
        <div className="pointer-events-none absolute inset-0 opacity-25">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/heroes/lancelot.webp"
            alt=""
            className="h-full w-full object-cover object-[75%_15%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111218] via-[#111218]/90 to-[#111218]/65" />
        </div>

        <div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_1.05fr]">
          {/* Left: Info & Pricelist */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#ffd31b]/35 bg-[#ffd31b]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#ffd31b]">
                <Swords className="h-4 w-4 shrink-0" />
                <span>{jokiConfig.badgeText}</span>
              </div>

              {jokiConfig.seasonBadgeText && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  <span>{jokiConfig.seasonBadgeText}</span>
                </div>
              )}
            </div>

            <h2 className="font-display mt-4 text-4xl font-extrabold text-white sm:text-5xl">
              <span className="skew-display">
                {jokiConfig.titlePrefix ? `${jokiConfig.titlePrefix} ` : ""}
                <span className="text-[#ffd31b]">{jokiConfig.titleHighlight}</span>
              </span>
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
              {jokiConfig.description}
            </p>

            {/* Pricelist Grid */}
            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                {jokiConfig.pricelistHeading}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs sm:text-sm">
                {jokiConfig.tiers.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#090a0e]/90 px-3.5 py-2.5"
                  >
                    <span className="font-semibold text-zinc-200">{item.label}</span>
                    <span className="font-bold text-[#ffd31b]">{formatIdr(item.rate)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildWaUrl(
                  "Halo Admin imannnxml, saya mau tanya tarif dan waktu pengerjaan joki rank MLBB.",
                  whatsappIntl
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:border-[#ffd31b] hover:text-[#ffd31b]"
              >
                <MessageCircle className="h-4 w-4 text-[#ffd31b]" />
                {jokiConfig.askAdminText}
              </a>
            </div>
          </div>

          {/* Right: Interactive Joki Price Calculator */}
          <div className="rounded-2xl border border-[#ffd31b]/30 bg-[#0b0c11]/95 p-5 shadow-2xl backdrop-blur-md sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-white/10 pb-3.5">
              <Calculator className="h-5 w-5 text-[#ffd31b]" />
              <h3 className="font-display text-2xl font-bold text-white">
                {jokiConfig.calculatorTitle}
              </h3>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-[1fr_115px]">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Rank Saat Ini
                  <select
                    value={fromIdx}
                    onChange={(e) => {
                      const idx = Number(e.target.value);
                      setFromIdx(idx);
                      const r = ALL_RANKS[idx];
                      setFromStar(r.min || 1);
                    }}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#13141c] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  >
                    {groupedRanks.map(([group, items]) => (
                      <optgroup key={group} label={group}>
                        {items.map(({ rank, index }) => (
                          <option key={rank.label} value={index}>
                            {rank.label}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Bintang
                  <input
                    type="number"
                    min={fromRank.min}
                    max={fromRank.max}
                    value={fromStar}
                    onChange={(e) => setFromStar(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#13141c] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_115px]">
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Target Rank
                  <select
                    value={toIdx}
                    onChange={(e) => {
                      const idx = Number(e.target.value);
                      setToIdx(idx);
                      const r = ALL_RANKS[idx];
                      setToStar(r.min || 1);
                    }}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#13141c] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  >
                    {groupedRanks.map(([group, items]) => (
                      <optgroup key={group} label={group}>
                        {items.map(({ rank, index }) => (
                          <option key={rank.label} value={index}>
                            {rank.label}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Bintang
                  <input
                    type="number"
                    min={toRank.min}
                    max={toRank.max}
                    value={toStar}
                    onChange={(e) => setToStar(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#13141c] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
                  />
                </label>
              </div>

              {/* Result Box */}
              {calc.error ? (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200">
                  {calc.error}
                </div>
              ) : (
                <div className="rounded-xl border border-[#ffd31b]/30 bg-[#ffd31b]/10 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-200">Total Tambahan Bintang</span>
                    <span className="inline-flex items-center gap-1.5 font-extrabold text-[#ffd31b]">
                      <Star className="h-4 w-4 fill-[#ffd31b]" />
                      {calc.needed} Bintang
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
                    <span className="text-sm text-zinc-200">Estimasi Biaya Joki</span>
                    <span className="font-display text-2xl font-extrabold text-[#ffd31b]">
                      {formatIdr(calc.estimatedCost || 0)}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-zinc-400">
                    {jokiConfig.calculatorNote}
                  </p>
                </div>
              )}

              <a
                href={buildWaUrl(orderMsg, whatsappIntl)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ffd31b] py-3.5 text-sm font-extrabold uppercase tracking-wide text-[#08090d] transition hover:bg-[#ffe152]"
              >
                <MessageCircle className="h-4 w-4" />
                {jokiConfig.orderButtonText}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
