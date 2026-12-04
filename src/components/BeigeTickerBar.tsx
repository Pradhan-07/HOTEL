"use client";

import React from "react";

export function BeigeTickerBar({ items }: { items: string[] }) {
  const safeItems = items.length > 0 ? items : ["PET FRIENDLY", "1.2 ACRE LAWN"];

  const renderTrack = (ariaHidden = false) => (
    <div aria-hidden={ariaHidden} className="flex items-center shrink-0 gap-6 pr-6">
      {safeItems.map((item, idx) => (
        <React.Fragment key={`${item}-${idx}`}>
          <span className="font-mono uppercase text-[12px] sm:text-[13px] tracking-[0.08em] font-semibold text-white whitespace-nowrap">
            {item}
          </span>
          <span className="text-gold-400 text-xs leading-none select-none" aria-hidden="true">
            ✦
          </span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="ticker-wrap w-full max-w-[100vw] h-[46px] bg-maroon-700 border-y border-gold-500 overflow-hidden flex items-center select-none">
      <div className="animate-top-ticker">
        <div className="flex items-center">{renderTrack(false)}</div>
        <div className="flex items-center" aria-hidden="true">
          {renderTrack(true)}
        </div>
      </div>
    </div>
  );
}
