"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface GalleryRow {
  id: string;
  src: string;
  title: string;
  category: string;
}

const CATEGORIES = ["All", "Rooms", "Lawns", "Food", "Events", "Activities"];

export function GalleryClient({ items: allItems }: { items: GalleryRow[] }) {
  const [cat, setCat] = useState("All");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const items = cat === "All" ? allItems : allItems.filter((i) => i.category === cat);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIdx(null);
      if (e.key === "ArrowRight") setSelectedIdx((p) => (p === null ? null : (p + 1) % items.length));
      if (e.key === "ArrowLeft")
        setSelectedIdx((p) => (p === null ? null : (p - 1 + items.length) % items.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIdx, items.length]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-charcoal">
          Resort gallery
        </h1>
        <p className="text-sm sm:text-base text-muted mt-2">
          Photos of our rooms, 1.2 acre garden lawn, Nimantran dining and nearby activities.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => {
              setCat(c);
              setSelectedIdx(null);
            }}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              cat === c
                ? "bg-maroon-700 text-white"
                : "bg-white text-charcoal border border-cream-300 hover:bg-cream-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item, idx) => (
          <button
            key={item.id}
            onClick={() => setSelectedIdx(idx)}
            className="text-left rounded-lg overflow-hidden bg-white border border-cream-300 shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="relative w-full aspect-[4/3] overflow-hidden">
              <Image
                src={item.src}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <div className="p-3.5 flex items-center justify-between">
              <span className="text-sm font-medium text-charcoal">{item.title}</span>
              <span className="text-xs px-2 py-0.5 rounded bg-cream-200 text-muted">
                {item.category}
              </span>
            </div>
          </button>
        ))}
      </div>

      {selectedIdx !== null && items[selectedIdx] && (
        <div
          onClick={() => setSelectedIdx(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <button
            onClick={() => setSelectedIdx(null)}
            className="absolute top-5 right-5 text-white p-2 rounded-full bg-white/15 hover:bg-white/25"
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIdx((selectedIdx - 1 + items.length) % items.length);
            }}
            className="absolute left-4 text-white p-2.5 rounded-full bg-white/15 hover:bg-white/25"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl h-[75vh]"
          >
            <Image
              src={items[selectedIdx].src}
              alt={items[selectedIdx].title}
              fill
              className="object-contain"
              sizes="100vw"
            />
            <p className="absolute -bottom-8 inset-x-0 text-center text-cream-100 text-sm">
              {items[selectedIdx].title} ({selectedIdx + 1}/{items.length})
            </p>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIdx((selectedIdx + 1) % items.length);
            }}
            className="absolute right-4 text-white p-2.5 rounded-full bg-white/15 hover:bg-white/25"
            aria-label="Next image"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}
