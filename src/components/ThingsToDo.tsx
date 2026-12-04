"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Compass, Flame, Waves, PawPrint, ChevronRight, Utensils } from "lucide-react";
import type { ActivityItem } from "@/lib/site-content";

const ICON_MAP = {
  skydiving: Compass,
  bonfire: Flame,
  lake: Waves,
  pets: PawPrint,
};

export function ThingsToDo({ items }: { items: ActivityItem[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const manualPauseUntil = useRef(0);
  const touchStartX = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) setEntered(true);
  }, []);

  // Track viewport visibility (entrance once + pause timer when off-screen)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight + 120) {
      setEntered(true);
      setInView(true);
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setEntered(true);
      },
      { threshold: 0.02, rootMargin: "80px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Auto-advance every 5s when inView, not paused, tab visible, not reduced-motion
  useEffect(() => {
    if (reduced || !inView || paused || items.length <= 1) return;

    const timer = setInterval(() => {
      if (document.hidden) return;
      if (Date.now() < manualPauseUntil.current) return;
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [reduced, inView, paused, items.length]);

  const selectItem = (idx: number) => {
    setActiveIdx(idx);
    manualPauseUntil.current = Date.now() + 10_000;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      selectItem((activeIdx + 1) % items.length);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      selectItem((activeIdx - 1 + items.length) % items.length);
    }
  };

  const activeItem = items[activeIdx] || items[0];
  if (!activeItem) return null;

  return (
    <section
      ref={sectionRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="py-16 bg-white border-y border-cream-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Image Stage (aspect 4:3, rounded 12px, slide in from left once) */}
        <div
          onTouchStart={(e) => {
            if (e.touches[0]) touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null || !e.changedTouches[0]) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (dx < -40) selectItem((activeIdx + 1) % items.length);
            if (dx > 40) selectItem((activeIdx - 1 + items.length) % items.length);
            touchStartX.current = null;
          }}
          className={`lg:col-span-6 relative aspect-[4/3] rounded-xl overflow-hidden border border-cream-300 shadow-sm bg-cream-200 transition-all duration-600 ease-out ${
            entered ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-6"
          }`}
        >
          {items.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={`${item.title}-${idx}`}
                className={`absolute inset-0 transition-all duration-700 ease-out ${
                  isActive ? "opacity-100 scale-100 z-10" : "opacity-0 scale-[1.04] z-0 pointer-events-none"
                }`}
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              </div>
            );
          })}

          {/* Caption chip on image */}
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1.5 rounded-md bg-white text-charcoal text-xs font-semibold shadow-sm">
              {activeItem.title}
            </span>
            {activeItem.distanceBadge && (
              <span className="px-3 py-1.5 rounded-md bg-maroon-700 text-white text-xs font-medium shadow-sm">
                {activeItem.distanceBadge}
              </span>
            )}
          </div>
        </div>

        {/* Right: Heading + Interactive List */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal">
              Things to do
            </h2>
            <p className="text-sm sm:text-base text-muted mt-1.5">
              Stay away from the busy market road while keeping Mount Abu&apos;s sights within a
              short drive.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Things to do around Hotel Toppers Corner"
            onKeyDown={onKeyDown}
            className="space-y-2.5"
          >
            {items.map((item, idx) => {
              const isActive = idx === activeIdx;
              const Icon = ICON_MAP[item.icon] || Compass;

              return (
                <button
                  key={`${item.title}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectItem(idx)}
                  style={{
                    transitionDelay: entered ? `${idx * 70}ms` : "0ms",
                  }}
                  className={`relative w-full text-left rounded-lg border transition-all duration-300 overflow-hidden ${
                    entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  } ${
                    isActive
                      ? "bg-maroon-50 border-maroon-700/30 border-l-[3px] border-l-maroon-700 p-4 shadow-sm"
                      : "bg-cream-100 border-cream-300 px-4 py-3 hover:bg-cream-200/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-maroon-700" : "text-muted"
                        }`}
                      />
                      <span
                        className={`text-sm font-semibold ${
                          isActive ? "text-maroon-800" : "text-charcoal"
                        }`}
                      >
                        {item.title}
                      </span>
                    </div>
                    {!isActive && <ChevronRight className="w-4 h-4 text-muted shrink-0" />}
                  </div>

                  {isActive && (
                    <p className="mt-2 pl-6 text-sm text-charcoal/85 leading-relaxed">
                      {item.description}
                    </p>
                  )}

                  {/* Thin 5s progress bar on active item */}
                  {isActive && !reduced && inView && !paused && (
                    <span
                      key={`prog-${activeIdx}`}
                      className="animate-things-progress absolute bottom-0 left-0 right-0 h-[2px] bg-maroon-700"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/experiences"
              className="px-5 py-2.5 rounded-md bg-maroon-700 text-white text-sm font-semibold hover:bg-maroon-800 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
            >
              View map and attractions
            </Link>
            <Link
              href="/dining"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-maroon-700 text-maroon-700 text-sm font-semibold hover:bg-maroon-50 hover:-translate-y-0.5 transition-all duration-200"
            >
              <Utensils className="w-4 h-4" />
              Nimantran menu
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
