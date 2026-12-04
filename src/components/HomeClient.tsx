"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Users,
  Wifi,
  Trees,
  Plus,
  Minus,
  ArrowRight,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { useApp } from "./Providers";
import { formatINR } from "@/lib/pricing";
import { FadeUp } from "./motion/FadeUp";
import { ThingsToDo } from "./ThingsToDo";
import { LawnCompare } from "./LawnCompare";
import { BeigeTickerBar } from "./BeigeTickerBar";
import type { SiteSettings, ActivityItem, EventsContent } from "@/lib/site-content";

interface RoomItem {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  tagline: string;
  taglineHi: string;
  description: string;
  descriptionHi: string;
  maxGuests: number;
  basePrice: number;
  breakfastIncluded: boolean;
  dinnerIncluded: boolean;
  petFriendly: boolean;
  images: string[];
}

interface HeroContent {
  title: string;
  titleHi?: string;
  subtitle: string;
  subtitleHi?: string;
  image: string;
}

interface FaqItem {
  q: string;
  a: string;
}

const ROOM_FILTERS = ["All", "Rooms", "Cottage", "Caravan", "Tree House"] as const;
type RoomFilter = (typeof ROOM_FILTERS)[number];

function matchesFilter(slug: string, filter: RoomFilter): boolean {
  if (filter === "All") return true;
  if (filter === "Rooms") {
    return (
      slug === "deluxe-ac-room" ||
      slug === "super-deluxe-ac-room" ||
      slug === "family-four-bed-ac-room"
    );
  }
  if (filter === "Cottage") return slug === "gazebo-garden-view-cottage";
  if (filter === "Caravan") return slug === "static-caravan";
  if (filter === "Tree House") return slug === "tree-house";
  return true;
}

export function HomeClient({
  rooms,
  hero,
  faqs,
  activities,
  events,
  settings,
}: {
  rooms: RoomItem[];
  hero: HeroContent;
  faqs: FaqItem[];
  activities: ActivityItem[];
  events: EventsContent;
  settings: SiteSettings;
}) {
  const router = useRouter();
  const { locale, t } = useApp();

  const [roomFilter, setRoomFilter] = useState<RoomFilter>("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const [checkIn, setCheckIn] = useState(tomorrow.toISOString().slice(0, 10));
  const [checkOut, setCheckOut] = useState(dayAfter.toISOString().slice(0, 10));
  const [guests, setGuests] = useState("2");
  const [checking, setChecking] = useState(false);

  const handleCheckAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    try {
      await fetch(
        `/api/rooms/availability?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`
      );
      router.push(`/rooms?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`);
    } finally {
      setChecking(false);
    }
  };

  const visibleRooms = rooms.filter((r) => matchesFilter(r.slug, roomFilter));
  const heroTitle = locale === "hi" && hero.titleHi ? hero.titleHi : hero.title;
  const heroSubtitle = locale === "hi" && hero.subtitleHi ? hero.subtitleHi : hero.subtitle;

  return (
    <div>
      {/* 1. HERO (Dynamic image & text from DB, static WebP, simple gradient) */}
      <section className="relative min-h-[540px] sm:min-h-[600px] flex items-center bg-maroon-900 overflow-hidden">
        <Image
          src={hero.image || "/images/hero-lawn-1.webp"}
          alt={heroTitle}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/70" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center text-white w-full">
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-semibold tracking-tight max-w-3xl mx-auto leading-tight">
            {heroTitle}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-cream-100 max-w-2xl mx-auto leading-relaxed">
            {heroSubtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/rooms"
              className="px-6 py-3 rounded-md bg-white text-maroon-800 font-semibold text-sm hover:bg-cream-100 transition-colors"
            >
              {t("hero_cta_rooms")}
            </Link>
            <Link
              href="/book"
              className="px-6 py-3 rounded-md bg-maroon-700 text-white border border-gold-500 font-semibold text-sm hover:bg-maroon-800 transition-colors"
            >
              {t("hero_cta_book")}
            </Link>
          </div>

          {/* Booking Widget */}
          <form
            onSubmit={handleCheckAvailability}
            className="mt-10 bg-white text-charcoal rounded-lg p-4 sm:p-5 shadow-md border border-cream-300 max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left"
          >
            <div>
              <label className="text-xs font-semibold text-charcoal flex items-center gap-1.5 mb-1">
                <Calendar className="w-3.5 h-3.5 text-maroon-700" />
                {t("widget_checkin")}
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-md border border-cream-300 bg-white text-sm focus:outline-none focus:border-maroon-700"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-charcoal flex items-center gap-1.5 mb-1">
                <Calendar className="w-3.5 h-3.5 text-maroon-700" />
                {t("widget_checkout")}
              </label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-md border border-cream-300 bg-white text-sm focus:outline-none focus:border-maroon-700"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-charcoal flex items-center gap-1.5 mb-1">
                <Users className="w-3.5 h-3.5 text-maroon-700" />
                {t("widget_guests")}
              </label>
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-cream-300 bg-white text-sm focus:outline-none focus:border-maroon-700"
              >
                <option value="2">2 Adults, 1 Room</option>
                <option value="3">3 Adults, 1 Room</option>
                <option value="4">4 Guests (Family Room)</option>
                <option value="6">6 Guests (Family Four Bed)</option>
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <button
                type="submit"
                disabled={checking}
                className="w-full py-2 px-4 rounded-md bg-maroon-700 text-white font-semibold text-sm hover:bg-maroon-800 transition-colors flex items-center justify-center gap-2 h-[38px]"
              >
                {checking ? "Checking..." : t("widget_check")}
                <ArrowRight className="w-4 h-4 text-gold-400" />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* BEIGE TICKER STRIP DIRECTLY BELOW HERO */}
      <BeigeTickerBar items={settings.beigeTickerItems} />

      {/* 3. ROOMS AND STAYS (Dynamic DB-driven 3x2 Grid) */}
      <section className="py-16 bg-cream-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal">
                  {t("section_stays_title")}
                </h2>
                <p className="text-sm sm:text-base text-muted mt-2">
                  {t("section_stays_sub")}
                </p>
              </div>
              <Link
                href="/rooms"
                className="text-sm font-semibold text-maroon-700 hover:underline inline-flex items-center gap-1 shrink-0"
              >
                Compare all rooms <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeUp>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {ROOM_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setRoomFilter(f)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  roomFilter === f
                    ? "bg-maroon-700 text-white"
                    : "bg-white text-charcoal border border-cream-300 hover:bg-cream-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleRooms.map((room) => (
              <article
                key={room.id}
                className="group bg-white rounded-lg overflow-hidden border border-cream-300 shadow-sm flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
                  <Image
                    src={room.images[0] || "/images/deluxe-room.webp"}
                    alt={room.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-maroon-700 text-white text-xs font-medium">
                    {room.dinnerIncluded ? t("breakfast_dinner") : t("breakfast_included")}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-serif text-xl font-semibold text-maroon-700">
                    {locale === "hi" ? room.nameHi : room.name}
                  </h3>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-maroon-700" />
                      {room.maxGuests} guests
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Trees className="w-3.5 h-3.5 text-maroon-700" />
                      Garden view
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Wifi className="w-3.5 h-3.5 text-maroon-700" />
                      Free Wi-Fi
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-charcoal/85 line-clamp-2 flex-1">
                    {locale === "hi" && room.descriptionHi ? room.descriptionHi : room.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-cream-300 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-serif text-xl font-bold text-charcoal leading-tight">
                        {formatINR(room.basePrice)}
                      </p>
                      <p className="text-xs text-muted">{t("per_night")}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/rooms/${room.slug}`}
                        className="px-3 py-2 rounded-md border border-maroon-700 text-maroon-700 text-xs font-semibold hover:bg-maroon-50 transition-colors whitespace-nowrap"
                      >
                        {t("view_details")}
                      </Link>
                      <Link
                        href={`/book?room=${room.slug}&checkIn=${checkIn}&checkOut=${checkOut}`}
                        className="px-3 py-2 rounded-md bg-maroon-700 text-white text-xs font-semibold hover:bg-maroon-800 transition-colors whitespace-nowrap"
                      >
                        {t("book_now")}
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. THINGS TO DO (Interactive DB-driven showcase) */}
      <ThingsToDo items={activities} />

      {/* 5. WEDDINGS AND EVENTS (Interactive LawnCompare day/evening slider) */}
      <LawnCompare events={events} />

      {/* 6. PLAIN GUEST REVIEWS ROW */}
      <section className="py-10 bg-white border-y border-cream-300">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal">
              Read what guests say about us
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-0.5">
              See verified guest feedback on our public listing pages.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            <a
              href={settings.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-maroon-700 hover:underline"
            >
              Google Reviews <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <span className="text-cream-300">|</span>
            <a
              href={settings.tripAdvisorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-maroon-700 hover:underline"
            >
              TripAdvisor <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* 7. FAQ ACCORDION (Dynamic from DB) */}
      <section className="py-16 bg-cream-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold text-charcoal text-center mb-8">
            Frequently asked questions
          </h2>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-lg border border-cream-300 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-charcoal text-sm sm:text-base"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <Minus className="w-4 h-4 text-maroon-700 shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-maroon-700 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-charcoal/85 leading-relaxed border-t border-cream-200 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 p-5 rounded-lg bg-maroon-800 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-gold-400 shrink-0" />
              <div className="text-sm">
                <p className="font-semibold">{settings.address}</p>
                <p className="text-cream-200 text-xs">
                  2.0 km from Central Bus Stand · 2.6 km from Nakki Lake
                </p>
              </div>
            </div>
            <Link
              href="/book"
              className="px-5 py-2.5 rounded-md bg-gold-500 text-maroon-900 font-semibold text-sm shrink-0 hover:bg-gold-400 transition-colors"
            >
              Book Direct
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
