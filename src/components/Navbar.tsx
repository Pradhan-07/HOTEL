"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Globe } from "lucide-react";
import { useApp } from "./Providers";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { locale, setLocale, t } = useApp();

  if (pathname?.startsWith("/admin")) return null;

  const links = [
    { href: "/rooms", label: t("nav_rooms") },
    { href: "/dining", label: t("nav_dining") },
    { href: "/experiences", label: t("nav_experiences") },
    { href: "/weddings", label: t("nav_weddings") },
    { href: "/gallery", label: t("nav_gallery") },
    { href: "/contact", label: t("nav_contact") },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-cream-300 shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <Image
            src="/images/logo.webp"
            alt="Hotel Toppers Corner Mount Abu"
            width={118}
            height={54}
            className="h-10 w-auto object-contain"
            priority
          />
        </Link>

        <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-charcoal">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`py-1 transition-colors hover:text-maroon-700 ${
                  active ? "text-maroon-700 font-semibold border-b-2 border-gold-500" : ""
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setLocale(locale === "en" ? "hi" : "en")}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-cream-300 text-xs font-medium text-charcoal hover:bg-cream-100 transition-colors"
            title="Switch Language (English / Hindi)"
          >
            <Globe className="w-3.5 h-3.5 text-maroon-700" />
            {locale === "en" ? "हिंदी" : "EN"}
          </button>

          <Link
            href="/book"
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-md bg-maroon-700 text-white text-sm font-semibold hover:bg-maroon-800 transition-colors"
          >
            {t("nav_book")}
          </Link>

          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden p-2 rounded-md text-charcoal hover:bg-cream-100"
            aria-label="Toggle Menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="lg:hidden bg-white border-t border-cream-300 px-4 py-4 space-y-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-2 px-3 rounded-md text-sm font-medium text-charcoal hover:bg-cream-100"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/book"
            onClick={() => setOpen(false)}
            className="block text-center mt-2 py-2.5 px-4 rounded-md bg-maroon-700 text-white text-sm font-semibold"
          >
            {t("nav_book")}
          </Link>
        </div>
      )}
    </header>
  );
}
