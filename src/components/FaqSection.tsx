import { Plus } from "lucide-react";
import type { FaqItem } from "@/lib/types";

interface FaqSectionProps {
  faqs: FaqItem[];
}

export default function FaqSection({ faqs }: FaqSectionProps) {
  return (
    <section id="faq" className="mx-auto max-w-[1260px] px-3.5 py-9 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-[#ffd31b] sm:text-xs">
        <span className="slashes" aria-hidden="true" />
        <span>Informasi Penting</span>
      </div>
      <h2 className="font-display mt-1.5 text-2xl font-extrabold text-white sm:text-4xl">
        <span className="skew-display">
          Pertanyaan <span className="text-[#ffd31b]">Umum</span>
        </span>
      </h2>

      {faqs.length === 0 ? (
        <p className="mt-5 text-sm text-zinc-400">Belum ada pertanyaan umum yang ditampilkan.</p>
      ) : (
        <div className="mt-5 divide-y divide-white/10 border-y border-white/10 sm:mt-7">
          {faqs.map((item) => (
            <details key={item.id} className="group py-4 sm:py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-white transition hover:text-[#ffd31b] sm:text-lg">
              <span>{item.q}</span>
              <Plus className="h-5 w-5 shrink-0 text-[#ffd31b] transition-transform duration-200 group-open:rotate-45" />
            </summary>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              {item.a}
            </p>
          </details>
        ))}
        </div>
      )}
    </section>
  );
}
