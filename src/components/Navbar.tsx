"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, CalendarCog } from "lucide-react";

interface NavbarProps {
  stageName: string;
}

const NAV_LINKS = [
  { label: "Lịch diễn", href: "#schedule" },
  { label: "Âm nhạc", href: "#music" },
  { label: "Video", href: "#videos" },
  { label: "Hình ảnh", href: "#gallery" },
  { label: "Tiểu sử", href: "#about" },
  { label: "Booking", href: "#booking" },
];

export default function Navbar({ stageName }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-obsidian/85 backdrop-blur-md border-b border-white/8 py-4"
          : "bg-gradient-to-b from-obsidian/80 to-transparent py-6"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link
          href="/"
          className="font-serif text-2xl tracking-[0.22em] text-ivory transition-colors hover:text-gold"
        >
          {stageName}
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-9 md:flex" aria-label="Điều hướng chính">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-medium uppercase tracking-[0.2em] text-muted transition-colors duration-200 hover:text-ivory"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 border border-gold/40 px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-gold transition-all duration-200 hover:border-gold hover:bg-gold hover:text-obsidian"
          >
            <CalendarCog className="h-3.5 w-3.5" />
            Quản trị
          </Link>
        </nav>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
          className="cursor-pointer p-2 text-ivory transition-colors hover:text-gold md:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-b border-white/10 bg-obsidian/95 px-6 pb-8 pt-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm uppercase tracking-[0.2em] text-muted transition-colors hover:text-ivory"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex w-fit items-center gap-2 border border-gold/50 px-4 py-2.5 text-xs uppercase tracking-[0.18em] text-gold"
            >
              <CalendarCog className="h-3.5 w-3.5" />
              Quản lý lịch diễn
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
