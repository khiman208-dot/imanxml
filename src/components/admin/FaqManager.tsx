"use client";

import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Save, X, HelpCircle, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { FaqItem } from "@/lib/types";

interface FaqManagerProps {
  initialFaqs: FaqItem[];
  onRefresh: () => Promise<void>;
}

export default function FaqManager({ initialFaqs, onRefresh }: FaqManagerProps) {
  const supabase = createClient();

  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setFaqs(initialFaqs);
  }, [initialFaqs]);

  const persistFaqs = async (nextFaqs: FaqItem[]) => {
    setSaving(true);
    setErrorMsg("");
    try {
      const { error } = await supabase
        .from("store_settings")
        .upsert(
          {
            key: "faq_items",
            value: nextFaqs,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "key" }
        );

      if (error) {
        setErrorMsg("Gagal menyimpan FAQ: " + error.message);
        return false;
      }

      setFaqs(nextFaqs);
      await onRefresh();
      return true;
    } finally {
      setSaving(false);
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setQuestion("");
    setAnswer("");
    setErrorMsg("");
    setFormOpen(true);
  };

  const openEditForm = (item: FaqItem) => {
    setEditingId(item.id);
    setQuestion(item.q);
    setAnswer(item.a);
    setErrorMsg("");
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setQuestion("");
    setAnswer("");
    setErrorMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQ = question.trim();
    const cleanA = answer.trim();
    if (!cleanQ || !cleanA) {
      setErrorMsg("Pertanyaan dan jawaban wajib diisi.");
      return;
    }

    let nextFaqs: FaqItem[];
    if (editingId) {
      nextFaqs = faqs.map((item) =>
        item.id === editingId ? { ...item, q: cleanQ, a: cleanA } : item
      );
    } else {
      const newItem: FaqItem = {
        id: `faq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        q: cleanQ,
        a: cleanA,
      };
      nextFaqs = [...faqs, newItem];
    }

    const ok = await persistFaqs(nextFaqs);
    if (ok) {
      closeForm();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus pertanyaan umum ini?")) return;
    const nextFaqs = faqs.filter((item) => item.id !== id);
    await persistFaqs(nextFaqs);
  };

  const moveItem = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= faqs.length) return;
    const nextFaqs = [...faqs];
    const [moved] = nextFaqs.splice(index, 1);
    nextFaqs.splice(target, 0, moved);
    await persistFaqs(nextFaqs);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
            Kelola Pertanyaan Umum (FAQ)
          </h2>
          <p className="text-xs text-zinc-400">
            Tambah, ubah, atur urutan, atau hapus FAQ yang tampil di halaman utama.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#ffd31b] px-3.5 py-2 text-xs font-extrabold text-black transition hover:bg-[#ffe152] sm:px-4 sm:py-2.5 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          Tambah FAQ
        </button>
      </div>

      {errorMsg && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {errorMsg}
        </p>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#ffd31b]/30 bg-[#121319] p-4 shadow-xl sm:p-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white sm:text-base">
              <HelpCircle className="h-4 w-4 text-[#ffd31b]" />
              {editingId ? "Edit Pertanyaan Umum" : "Tambah Pertanyaan Umum Baru"}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              aria-label="Tutup form FAQ"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Pertanyaan
              <input
                type="text"
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Contoh: Apakah akun bergaransi jika terjadi kendala?"
                className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-[#090a0e] px-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>

            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Jawaban
              <textarea
                required
                rows={4}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Tuliskan penjelasan lengkap yang mudah dipahami pembeli..."
                className="mt-1 w-full rounded-xl border border-white/15 bg-[#090a0e] p-3 text-sm font-normal text-white outline-none focus:border-[#ffd31b]"
              />
            </label>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-white/15 px-3.5 py-2 text-xs font-bold text-zinc-300 hover:bg-white/5"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#ffd31b] px-4 py-2 text-xs font-extrabold text-black hover:bg-[#ffe152] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {editingId ? "Simpan Perubahan" : "Simpan FAQ"}
            </button>
          </div>
        </form>
      )}

      {faqs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#121319] p-10 text-center text-sm text-zinc-400">
          Belum ada pertanyaan umum. Klik <strong>Tambah FAQ</strong> untuk membuat daftar baru.
        </div>
      ) : (
        <div className="space-y-2.5">
          {faqs.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-white/10 bg-[#121319] p-3.5 sm:p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#ffd31b]/15 px-2 py-0.5 text-[10px] font-bold text-[#ffd31b]">
                      FAQ #{idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-white sm:text-base">{item.q}</h3>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-zinc-300 sm:text-sm">
                    {item.a}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={saving || idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    title="Geser ke atas"
                    className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-300 hover:border-[#ffd31b]/50 hover:text-white disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={saving || idx === faqs.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    title="Geser ke bawah"
                    className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-300 hover:border-[#ffd31b]/50 hover:text-white disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => openEditForm(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-white hover:border-[#ffd31b]/60 hover:text-[#ffd31b] disabled:opacity-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500 hover:text-white disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
