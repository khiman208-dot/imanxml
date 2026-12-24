"use client";

import { useEffect, useState } from "react";
import { Swords, Save, RotateCcw, Loader2, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_JOKI_CONFIG } from "@/lib/constants";
import type { JokiConfig } from "@/lib/types";

interface JokiManagerProps {
  initialConfig: JokiConfig;
  onRefresh: () => Promise<void>;
}

function formatDots(value: number): string {
  if (!value) return "0";
  return new Intl.NumberFormat("id-ID").format(value);
}

function parseDots(raw: string): number {
  const digits = raw.replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

export default function JokiManager({ initialConfig, onRefresh }: JokiManagerProps) {
  const supabase = createClient();

  const [config, setConfig] = useState<JokiConfig>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setConfig(initialConfig);
  }, [initialConfig]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setErrorMsg("");

    try {
      const { error } = await supabase.from("store_settings").upsert(
        {
          key: "joki_config",
          value: config,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

      if (error) {
        setErrorMsg("Gagal menyimpan pengaturan Jasa Joki: " + error.message);
        return;
      }

      setSavedMsg("Pengaturan Jasa Joki berhasil disimpan!");
      setTimeout(() => setSavedMsg(""), 3000);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = () => {
    if (!confirm("Kembalikan kalimat dan harga Jasa Joki ke setelan awal?")) return;
    setConfig(DEFAULT_JOKI_CONFIG);
    setSavedMsg("");
    setErrorMsg("");
  };

  const updateTier = (index: number, field: "label" | "rate", val: string) => {
    setConfig((prev) => {
      const nextTiers = [...prev.tiers];
      if (field === "label") {
        nextTiers[index] = { ...nextTiers[index], label: val };
      } else {
        nextTiers[index] = { ...nextTiers[index], rate: parseDots(val) };
      }
      return { ...prev, tiers: nextTiers };
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display flex items-center gap-2 text-xl font-bold text-white sm:text-2xl">
            <Swords className="h-5 w-5 text-[#ffd31b]" />
            Kelola Kartu &amp; Harga Jasa Joki MLBB
          </h2>
          <p className="text-xs text-zinc-400">
            Ubah kalimat promo, judul pricelist, maupun tarif per bintang sesuai kebutuhan seasonal. Kalkulator otomatis mengikuti tarif baru.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefault}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Default
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ffd31b] px-4 py-2 text-xs font-extrabold text-black hover:bg-[#ffe152] disabled:opacity-60 sm:text-sm"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan Pengaturan
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {savedMsg}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      {/* Customizable Text Section */}
      <div className="rounded-2xl border border-white/10 bg-[#121319] p-4 sm:p-5">
        <h3 className="border-b border-white/10 pb-2.5 text-sm font-bold uppercase tracking-wider text-[#ffd31b]">
          Kalimat &amp; Teks Kartu Jasa Joki
        </h3>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Teks Badge Atas
            <input
              type="text"
              value={config.badgeText}
              onChange={(e) => setConfig((p) => ({ ...p, badgeText: e.target.value }))}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <div className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            <label className="block">
              Status Season (Samping Badge — Kosongkan utk Sembunyikan)
              <input
                type="text"
                value={config.seasonBadgeText}
                onChange={(e) => setConfig((p) => ({ ...p, seasonBadgeText: e.target.value }))}
                placeholder="EARLY SEASON"
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {["EARLY SEASON", "MID SEASON", "LATE SEASON", "END SEASON"].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setConfig((p) => ({ ...p, seasonBadgeText: preset }))}
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                    config.seasonBadgeText.toUpperCase() === preset
                      ? "bg-emerald-500 text-black"
                      : "border border-white/10 bg-white/5 text-zinc-300 hover:border-emerald-400/50"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 sm:col-span-2">
            Judul Pricelist
            <input
              type="text"
              value={config.pricelistHeading}
              onChange={(e) => setConfig((p) => ({ ...p, pricelistHeading: e.target.value }))}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Judul Utama (Putih)
            <input
              type="text"
              value={config.titlePrefix}
              onChange={(e) => setConfig((p) => ({ ...p, titlePrefix: e.target.value }))}
              placeholder="Contoh: Kejar"
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Judul Sorotan (Kuning)
            <input
              type="text"
              value={config.titleHighlight}
              onChange={(e) => setConfig((p) => ({ ...p, titleHighlight: e.target.value }))}
              placeholder="Contoh: Rank Impianmu"
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300 sm:col-span-2">
            Deskripsi Layanan Joki
            <textarea
              rows={3}
              value={config.description}
              onChange={(e) => setConfig((p) => ({ ...p, description: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#090a0e] p-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Teks Tombol Tanya Admin
            <input
              type="text"
              value={config.askAdminText}
              onChange={(e) => setConfig((p) => ({ ...p, askAdminText: e.target.value }))}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Judul Kartu Kalkulator
            <input
              type="text"
              value={config.calculatorTitle}
              onChange={(e) => setConfig((p) => ({ ...p, calculatorTitle: e.target.value }))}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Teks Tombol Order WhatsApp
            <input
              type="text"
              value={config.orderButtonText}
              onChange={(e) => setConfig((p) => ({ ...p, orderButtonText: e.target.value }))}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>

          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Catatan Kaki Kalkulator
            <input
              type="text"
              value={config.calculatorNote}
              onChange={(e) => setConfig((p) => ({ ...p, calculatorNote: e.target.value }))}
              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
            />
          </label>
        </div>
      </div>

      {/* Pricelist Rates Section */}
      <div className="rounded-2xl border border-white/10 bg-[#121319] p-4 sm:p-5">
        <div className="border-b border-white/10 pb-2.5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#ffd31b]">
            Daftar Harga Per Bintang (Pricelist &amp; Kalkulator)
          </h3>
          <p className="mt-0.5 text-[11px] text-zinc-400">
            Full Grading tidak lagi dipisahkan (dihitung memakai tarif Mythic biasa). Ubah nama tier atau harga Rp per bintang di bawah.
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {config.tiers.map((tier, idx) => (
            <div
              key={tier.id}
              className="space-y-2 rounded-xl border border-white/10 bg-[#090a0e] p-3"
            >
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Label Tier
                <input
                  type="text"
                  value={tier.label}
                  onChange={(e) => updateTier(idx, "label", e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#121319] px-2.5 text-xs font-semibold text-white outline-none focus:border-[#ffd31b]"
                />
              </label>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Harga / Bintang (Rp)
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatDots(tier.rate)}
                  onChange={(e) => updateTier(idx, "rate", e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#121319] px-2.5 text-sm font-bold text-[#ffd31b] outline-none focus:border-[#ffd31b]"
                />
              </label>
            </div>
          ))}

          <div className="space-y-2 rounded-xl border border-dashed border-white/15 bg-[#090a0e] p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Rank Awal (Kalkulator)
            </div>
            <p className="text-[11px] text-zinc-400">Warrior / Elite / Master</p>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Harga / Bintang (Rp)
              <input
                type="text"
                inputMode="numeric"
                value={formatDots(config.earlyRankRate)}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, earlyRankRate: parseDots(e.target.value) }))
                }
                className="mt-1 h-9 w-full rounded-lg border border-white/15 bg-[#121319] px-2.5 text-sm font-bold text-[#ffd31b] outline-none focus:border-[#ffd31b]"
              />
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
