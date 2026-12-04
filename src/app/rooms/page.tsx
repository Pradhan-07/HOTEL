"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Users,
  PawPrint,
  Check,
  Calendar,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { formatINR } from "@/lib/pricing";

interface AvailRoom {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  maxGuests: number;
  basePrice: number;
  nightlyRate: number;
  petFriendly: boolean;
  breakfastIncluded: boolean;
  dinnerIncluded: boolean;
  availableUnits: number;
  totalUnits: number;
  images: string[];
  amenities: string[];
  quote: {
    nights: number;
    roomTotal: number;
    taxAmount: number;
    totalAmount: number;
  };
}

function RoomsContent() {
  const sp = useSearchParams();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const [checkIn, setCheckIn] = useState(sp.get("checkIn") || tomorrow.toISOString().slice(0, 10));
  const [checkOut, setCheckOut] = useState(sp.get("checkOut") || dayAfter.toISOString().slice(0, 10));
  const [guests, setGuests] = useState(Number(sp.get("guests") || "2"));
  const [petOnly, setPetOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(15000);
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default");
  const [rooms, setRooms] = useState<AvailRoom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/rooms/availability?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`)
      .then((r) => r.json())
      .then((data) => {
        if (active && data.rooms) setRooms(data.rooms);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [checkIn, checkOut, guests]);

  const filtered = rooms
    .filter((r) => r.maxGuests >= guests)
    .filter((r) => (!petOnly ? true : r.petFriendly))
    .filter((r) => r.nightlyRate <= maxPrice)
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.nightlyRate - b.nightlyRate;
      if (sortBy === "price-desc") return b.nightlyRate - a.nightlyRate;
      return 0;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-gold-600">
          Direct Availability &amp; Best Tariff
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest-900 mt-2">
          Suites &amp; Handcrafted Stays
        </h1>
        <p className="text-sm sm:text-base text-charcoal/75 mt-2">
          Live availability for your dates. Use code <strong className="text-forest-800">DIRECT10</strong> at checkout for 10% off.
        </p>
      </div>

      {/* Filter & Date Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-forest-900/10 shadow-sm mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div>
          <label className="text-[11px] font-bold uppercase text-forest-800 flex items-center gap-1 mb-1">
            <Calendar className="w-3.5 h-3.5 text-gold-600" /> Check-In
          </label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase text-forest-800 flex items-center gap-1 mb-1">
            <Calendar className="w-3.5 h-3.5 text-gold-600" /> Check-Out
          </label>
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase text-forest-800 flex items-center gap-1 mb-1">
            <Users className="w-3.5 h-3.5 text-gold-600" /> Min Guests
          </label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm bg-white"
          >
            <option value={1}>1+ Guest</option>
            <option value={2}>2+ Guests</option>
            <option value={3}>3+ Guests</option>
            <option value={4}>4+ Guests</option>
          </select>
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase text-forest-800 flex items-center gap-1 mb-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gold-600" /> Max Rate: {formatINR(maxPrice)}
          </label>
          <input
            type="range"
            min={3500}
            max={15000}
            step={500}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-forest-800"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase text-forest-800 block mb-1">Sort By</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "default" | "price-asc" | "price-desc")}
            className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm bg-white"
          >
            <option value="default">Recommended</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-forest-900/15 cursor-pointer bg-cream-50 h-[38px]">
          <input
            type="checkbox"
            checked={petOnly}
            onChange={(e) => setPetOnly(e.target.checked)}
            className="accent-forest-800"
          />
          <PawPrint className="w-4 h-4 text-gold-600" />
          <span className="text-xs font-semibold text-forest-900">Pet-Friendly Only</span>
        </label>
      </div>

      {/* Room Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-cream-200 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-forest-900/10">
          <p className="font-serif text-xl text-forest-900">No rooms match your current filters.</p>
          <button
            onClick={() => {
              setGuests(1);
              setPetOnly(false);
              setMaxPrice(15000);
            }}
            className="mt-4 px-5 py-2 rounded-full bg-forest-800 text-cream-50 text-sm font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-2xl overflow-hidden border border-forest-900/10 shadow-sm hover:shadow-lg transition grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="relative h-64 lg:h-auto lg:col-span-5 bg-forest-100">
                <Image
                  src={room.images[0] || "/images/deluxe-room.webp"}
                  alt={room.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  {room.availableUnits === 0 ? (
                    <span className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold">
                      Sold Out for Dates
                    </span>
                  ) : room.availableUnits <= 2 ? (
                    <span className="px-3 py-1 rounded-full bg-amber-500 text-forest-900 text-xs font-bold shadow">
                      Only {room.availableUnits} left!
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-emerald-700 text-white text-xs font-semibold">
                      {room.availableUnits} Available
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6 sm:p-7 lg:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-2xl font-semibold text-forest-900">
                        {room.name}
                      </h2>
                      <p className="text-xs text-gold-600 font-semibold mt-0.5">{room.tagline}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-forest-50 text-forest-800 text-xs font-semibold">
                      Max {room.maxGuests} Guests
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-charcoal/80 leading-relaxed">
                    {room.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {room.amenities.slice(0, 5).map((am) => (
                      <span
                        key={am}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cream-100 text-xs text-forest-900 border border-forest-900/10"
                      >
                        <Check className="w-3 h-3 text-gold-600" /> {am}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-forest-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif text-2xl font-bold text-forest-900">
                        {formatINR(room.nightlyRate)}
                      </span>
                      <span className="text-xs text-charcoal/60">/ night</span>
                    </div>
                    <p className="text-xs text-forest-800 font-medium mt-0.5">
                      Total for {room.quote.nights} night(s):{" "}
                      <strong>{formatINR(room.quote.totalAmount)}</strong> (incl. taxes)
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Link
                      href={`/rooms/${room.slug}`}
                      className="px-4 py-2.5 rounded-xl border border-forest-900/20 text-sm font-semibold text-forest-900 hover:bg-forest-50 transition"
                    >
                      View Suite
                    </Link>
                    {room.availableUnits > 0 ? (
                      <Link
                        href={`/book?room=${room.slug}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`}
                        className="px-5 py-2.5 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold hover:bg-forest-700 transition flex items-center gap-1.5 shadow-sm"
                      >
                        <Sparkles className="w-4 h-4 text-gold-400" />
                        Book Now
                      </Link>
                    ) : (
                      <span className="px-5 py-2.5 rounded-xl bg-gray-200 text-gray-500 text-sm font-semibold cursor-not-allowed">
                        Unavailable
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function RoomsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading suites...</div>}>
      <RoomsContent />
    </Suspense>
  );
}
