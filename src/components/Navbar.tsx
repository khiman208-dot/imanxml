"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, MessageCircle } from "lucide-react";
import { buildWaUrl } from "@/lib/constants";

export function BrandMark({ className = "w-9 h-7" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 58 42" aria-hidden="true" className={className}>
      <path
        fill="#ffd31b"
        d="M0 36 14 6h9L9 36zM13 36 27 6h6l2 13L51 6h7L44 36H34l7-15-12 10-2-10-7 15z"
      />
      <path fill="#ffd31b" d="m12 2 12 0-2 4H10z" transform="translate(2 1)" />
    </svg>
  );
}

type HomeSectionId = "beranda" | "joki" | "testimoni" | "faq";

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<HomeSectionId>("beranda");

  useEffect(() => {
    if (pathname !== "/") return;

    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "joki" || hash === "testimoni" || hash === "faq" || hash === "beranda") {
        setActiveSection(hash);
      }
    };

    const detectSectionOnScroll = () => {
      const sections: HomeSectionId[] = ["beranda", "joki", "testimoni", "faq"];
      const cutoff = 140;
      let current: HomeSectionId = "beranda";

      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= cutoff) {
          current = id;
        }
      }

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        current = "faq";
      }

      setActiveSection(current);
    };

    syncFromHash();
    detectSectionOnScroll();

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          detectSectionOnScroll();
          ticking = false;
        });
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, [pathname]);

  const navLinks: {
    label: string;
    href: string;
    section?: HomeSectionId;
    active: boolean;
  }[] = [
    {
      label: "Beranda",
      href: "/#beranda",
      section: "beranda",
      active: pathname === "/" && activeSection === "beranda",
    },
    {
      label: "Katalog Akun",
      href: "/katalog",
      active: pathname.startsWith("/katalog"),
    },
    {
      label: "Jasa Joki MLBB",
      href: "/#joki",
      section: "joki",
      active: pathname === "/" && activeSection === "joki",
    },
    {
      label: "Testimoni",
      href: "/#testimoni",
      section: "testimoni",
      active: pathname === "/" && activeSection === "testimoni",
    },
    {
      label: "FAQ",
      href: "/#faq",
      section: "faq",
      active: pathname === "/" && activeSection === "faq",
    },
    {
      label: "Blog",
      href: "/blog",
      active: pathname.startsWith("/blog"),
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#08090d]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[58px] max-w-[1260px] items-center justify-between gap-3 px-3.5 sm:h-[70px] sm:px-6 lg:px-8">
        <Link
          href="/#beranda"
          onClick={() => setActiveSection("beranda")}
          className="flex items-center gap-2 text-lg font-extrabold italic tracking-tight text-white sm:text-xl"
        >
          <BrandMark className="h-6 w-8 shrink-0 sm:h-7 sm:w-9" />
          <span>
            IMANNN<span className="text-[#ffd31b]">XML</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Menu utama" className="hidden items-center gap-7 lg:flex">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => {
                if (item.section) setActiveSection(item.section);
              }}
              className={`relative py-2 text-sm font-semibold transition-colors hover:text-[#ffd31b] ${
                item.active ? "text-[#ffd31b]" : "text-zinc-300"
              }`}
            >
              {item.label}
              <span
                className={`absolute inset-x-0 -bottom-[2px] h-[2.5px] rounded-full bg-[#ffd31b] transition-transform duration-200 ${
                  item.active ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={buildWaUrl("Halo Admin imannnxml, saya mau tanya layanan jual beli akun / joki MLBB.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#ffd31b] px-3 py-1.5 text-xs font-bold text-[#090a0d] shadow-lg shadow-[#ffd31b]/10 transition hover:bg-[#ffe152] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Chat Admin</span>
          </a>

          <button
            type="button"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-white/10 bg-[#0d0e14] px-3.5 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-1.5">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => {
                  if (item.section) setActiveSection(item.section);
                  setOpen(false);
                }}
                className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  item.active
                    ? "border border-[#ffd31b]/40 bg-[#ffd31b]/15 text-[#ffd31b]"
                    : "bg-white/[0.03] text-zinc-200 hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
