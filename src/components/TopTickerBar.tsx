"use client";

import React from "react";
import { usePathname } from "next/navigation";
import type { SiteSettings } from "@/lib/site-content";

function TickerSegment({ settings }: { settings: SiteSettings }) {
  const tel1 = settings.phone1.replace(/[^0-9+]/g, "");
  const tel2 = settings.phone2.replace(/[^0-9+]/g, "");

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 text-[13px] sm:text-[14px] font-medium text-white">
      <span>{settings.topBarPrefix}</span>
      <a
        href={`tel:${tel1}`}
        className="text-gold-400 underline underline-offset-2 hover:text-gold-200 transition-colors"
      >
        {settings.phone1}
      </a>
      <span>,</span>
      <a
        href={`tel:${tel2}`}
        className="text-gold-400 underline underline-offset-2 hover:text-gold-200 transition-colors"
      >
        {settings.phone2}
      </a>
      <span className="mx-1.5 text-gold-400" aria-hidden="true">
        •
      </span>
      <span>{settings.topBarSuffix}</span>
      <span className="ml-1.5 text-gold-400" aria-hidden="true">
        •
      </span>
    </span>
  );
}

export function TopTickerBar({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <div className="ticker-wrap w-full max-w-[100vw] h-10 bg-maroon-700 border-b border-gold-500 overflow-hidden flex items-center">
      <div className="animate-top-ticker">
        <div className="flex items-center">
          <TickerSegment settings={settings} />
          <TickerSegment settings={settings} />
          <TickerSegment settings={settings} />
        </div>
        <div className="flex items-center" aria-hidden="true">
          <TickerSegment settings={settings} />
          <TickerSegment settings={settings} />
          <TickerSegment settings={settings} />
        </div>
      </div>
    </div>
  );
}
