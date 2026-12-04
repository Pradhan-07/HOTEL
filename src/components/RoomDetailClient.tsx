"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Star, PawPrint, Coffee, Utensils, X, ChevronLeft, ChevronRight } from "lucide-react";
import { formatINR } from "@/lib/pricing";
import { POLICIES } from "@/lib/hotel-data";

interface RoomDetailProps {
  room: {
    id: string;
    slug: string;
    name: string;
    tagline: string;
    description: string;
    maxGuests: number;
    basePrice: number;
    weekendPrice: number;
    peakPrice: number;
    taxPercent: number;
    breakfastIncluded: boolean;
    dinnerIncluded: boolean;
    petFriendly: boolean;
    amenities: string[];
    images: string[];
  };
  similarRooms: Array<{
    slug: string;
    name: string;
    basePrice: number;
    images: string[];
  }>;
  reviews: Array<{
    id: string;
    guestName: string;
    location: string;
    rating: number;
    comment: string;
  }>;
}

export function RoomDetailClient({ room, similarRooms, reviews }: RoomDetailProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  return (
    <div className="pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-xs text-charcoal/60 mb-4">
          <Link href="/" className="hover:underline">Home</Link> /{" "}
          <Link href="/rooms" className="hover:underline">Rooms</Link> /{" "}
          <span className="text-forest-900 font-semibold">{room.name}</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest-900">
              {room.name}
            </h1>
            <p className="text-gold-600 font-medium mt-1">{room.tagline}</p>
          </div>
          <div className="text-left md:text-right">
            <span className="font-serif text-3xl font-bold text-forest-900">
              {formatINR(room.basePrice)}
            </span>
            <span className="text-xs text-charcoal/60"> / night + {room.taxPercent}% GST</span>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-10">
          <button
            onClick={() => setLightboxIdx(0)}
            className="relative h-72 sm:h-96 md:col-span-2 rounded-2xl overflow-hidden bg-forest-100 group"
          >
            <Image
              src={room.images[0] || "/images/deluxe-room.webp"}
              alt={room.name}
              fill
              priority
              className="object-cover group-hover:scale-105 transition duration-500"
              sizes="(max-width: 768px) 100vw, 66vw"
            />
          </button>
          <div className="grid grid-cols-2 md:grid-cols-1 gap-3">
            {room.images.slice(1, 3).map((img, i) => (
              <button
                key={img}
                onClick={() => setLightboxIdx(i + 1)}
                className="relative h-36 md:h-[186px] rounded-2xl overflow-hidden bg-forest-100 group"
              >
                <Image
                  src={img}
                  alt={`${room.name} view ${i + 2}`}
                  fill
                  className="object-cover group-hover:scale-105 transition duration-500"
                  sizes="(max-width: 768px) 50vw, 33vw"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Details & Pricing Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-3">
                Suite Overview
              </h2>
              <p className="text-charcoal/85 leading-relaxed">{room.description}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest-50 text-forest-800 text-xs font-semibold">
                  <Coffee className="w-3.5 h-3.5 text-gold-600" />
                  {room.breakfastIncluded ? "Breakfast Included" : "Room Only"}
                </span>
                {room.dinnerIncluded && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold-100 text-forest-900 text-xs font-semibold">
                    <Utensils className="w-3.5 h-3.5 text-gold-600" /> Dinner Included
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-200 text-forest-900 text-xs font-semibold">
                  <PawPrint className="w-3.5 h-3.5 text-gold-600" />
                  {room.petFriendly ? "Pet-Friendly (₹800/day)" : "No Pets (Elevated Canopy)"}
                </span>
              </div>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-4">
                Amenities &amp; Inclusions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {room.amenities.map((am) => (
                  <div
                    key={am}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-forest-900/10 text-sm"
                  >
                    <Check className="w-4 h-4 text-gold-600 shrink-0" />
                    <span>{am}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-4">
                Resort Policies
              </h2>
              <div className="space-y-3">
                {POLICIES.slice(0, 3).map((p) => (
                  <div key={p.title} className="p-4 rounded-xl bg-white border border-forest-900/10">
                    <p className="font-semibold text-sm text-forest-900">{p.title}</p>
                    <p className="text-xs text-charcoal/75 mt-1">{p.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {reviews.length > 0 && (
              <div>
                <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-4">
                  Guest Reviews for {room.name}
                </h2>
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div key={r.id} className="p-5 rounded-2xl bg-white border border-forest-900/10">
                      <div className="flex gap-1 text-gold-500 mb-2">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-gold-500" />
                        ))}
                      </div>
                      <p className="text-sm italic text-charcoal/85">&ldquo;{r.comment}&rdquo;</p>
                      <p className="text-xs font-semibold text-forest-900 mt-2">
                        {r.guestName} • {r.location}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Rate Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-2xl p-6 border border-forest-900/15 shadow-lg space-y-4">
              <h3 className="font-serif text-xl font-semibold text-forest-900">
                Seasonal Tariff Guide
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-1.5 border-b border-forest-900/10">
                  <span className="text-charcoal/75">Weekday Rate</span>
                  <span className="font-semibold">{formatINR(room.basePrice)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-forest-900/10">
                  <span className="text-charcoal/75">Weekend (Fri–Sat)</span>
                  <span className="font-semibold">{formatINR(room.weekendPrice)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-forest-900/10">
                  <span className="text-charcoal/75">Peak Season</span>
                  <span className="font-semibold">{formatINR(room.peakPrice)}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-forest-50 text-xs text-forest-900">
                Use code <strong>DIRECT10</strong> on our booking page for 10% instant direct savings!
              </div>

              <Link
                href={`/book?room=${room.slug}`}
                className="block w-full text-center py-3.5 rounded-xl bg-forest-800 text-cream-50 font-semibold hover:bg-forest-700 transition shadow-md"
              >
                Book {room.name} Now
              </Link>
            </div>
          </div>
        </div>

        {/* Similar Rooms */}
        <div className="mt-16">
          <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-6">
            Explore Similar Suites
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {similarRooms.map((sr) => (
              <Link
                key={sr.slug}
                href={`/rooms/${sr.slug}`}
                className="group bg-white rounded-2xl overflow-hidden border border-forest-900/10 shadow-sm hover:shadow-md transition"
              >
                <div className="relative h-48 bg-forest-100">
                  <Image
                    src={sr.images[0] || "/images/deluxe-room.webp"}
                    alt={sr.name}
                    fill
                    className="object-cover group-hover:scale-105 transition"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="p-4 flex items-center justify-between">
                  <span className="font-serif font-semibold text-forest-900">{sr.name}</span>
                  <span className="text-sm font-bold text-gold-600">{formatINR(sr.basePrice)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky Mobile Book Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-cream-300 px-4 py-3 flex items-center justify-between lg:hidden">
        <div>
          <p className="font-serif font-bold text-lg text-forest-900">
            {formatINR(room.basePrice)} <span className="text-xs font-normal">/ night</span>
          </p>
        </div>
        <Link
          href={`/book?room=${room.slug}`}
          className="px-6 py-2.5 rounded-full bg-forest-800 text-cream-50 text-sm font-semibold"
        >
          Book Now
        </Link>
      </div>

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 text-white p-2 rounded-full bg-white/10"
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>
          <button
            onClick={() =>
              setLightboxIdx((lightboxIdx - 1 + room.images.length) % room.images.length)
            }
            className="absolute left-4 text-white p-2 rounded-full bg-white/10"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="relative w-full max-w-4xl h-[70vh]">
            <Image
              src={room.images[lightboxIdx]}
              alt={room.name}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>
          <button
            onClick={() => setLightboxIdx((lightboxIdx + 1) % room.images.length)}
            className="absolute right-4 text-white p-2 rounded-full bg-white/10"
            aria-label="Next image"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}
