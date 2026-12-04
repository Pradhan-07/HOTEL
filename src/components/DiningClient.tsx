"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Utensils, Flame, Leaf, CheckCircle2 } from "lucide-react";
import { formatINR } from "@/lib/pricing";
import { useApp } from "@/components/Providers";

interface MenuItemRow {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  veg: boolean;
  popular: boolean;
}

export function DiningClient({ items }: { items: MenuItemRow[] }) {
  const { showToast } = useApp();
  const [vegOnly, setVegOnly] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState("4");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const categories = Array.from(new Set(items.map((i) => i.category)));

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "DINING",
          name,
          phone,
          eventDate: date,
          guestCount: Number(guests),
          message: notes || "Nimantran Lawn Table Reservation",
        }),
      });
      if (res.ok) {
        setSubmitted(true);
        showToast("Table reservation request sent to Nimantran");
      } else {
        showToast("Please check your details and try again", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-charcoal">
            Dining at Nimantran
          </h1>
          <p className="mt-4 text-charcoal/80 leading-relaxed">
            Mewari, Rajasthani and North Indian dishes including Dal Baati Churma, Gatte Ki Sabzi
            and lawn grills, served indoors or on the 1.2 acre lawn.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => setVegOnly(!vegOnly)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold border transition-colors ${
                vegOnly
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-charcoal border-cream-300"
              }`}
            >
              <Leaf className="w-4 h-4" />
              {vegOnly ? "Showing Pure Veg Only" : "Filter Pure Veg"}
            </button>
            <a
              href="#reserve-table"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-maroon-700 text-white text-sm font-semibold hover:bg-maroon-800 transition-colors"
            >
              <Utensils className="w-4 h-4 text-gold-400" />
              Reserve a Table
            </a>
          </div>
        </div>
        <div className="relative h-72 sm:h-96 rounded-lg overflow-hidden shadow-sm border border-cream-300">
          <Image
            src="/images/1-1-1024x768.webp"
            alt="Nimantran Restaurant at Hotel Toppers Corner"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </div>

      <div className="space-y-10">
        {categories.map((cat) => {
          const catItems = items.filter((i) => i.category === cat && (!vegOnly || i.veg));
          if (catItems.length === 0) return null;
          return (
            <div key={cat}>
              <h2 className="font-serif text-2xl font-semibold text-charcoal pb-3 border-b border-cream-300 mb-5">
                {cat}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {catItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-5 rounded-lg border border-cream-300 flex justify-between gap-4 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
                            item.veg ? "border-emerald-600" : "border-red-600"
                          }`}
                          title={item.veg ? "Vegetarian" : "Non-Vegetarian"}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              item.veg ? "bg-emerald-600" : "bg-red-600"
                            }`}
                          />
                        </span>
                        <h3 className="font-semibold text-charcoal">{item.name}</h3>
                        {item.popular && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gold-100 text-gold-600 text-[10px] font-bold uppercase">
                            <Flame className="w-3 h-3" /> Popular
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted mt-1.5 leading-relaxed">{item.description}</p>
                    </div>
                    <div className="font-serif font-bold text-charcoal shrink-0">
                      {formatINR(item.price)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <section
        id="reserve-table"
        className="bg-maroon-800 text-white rounded-lg p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center"
      >
        <div>
          <h2 className="font-serif text-3xl font-semibold">Reserve a table at Nimantran</h2>
          <p className="mt-3 text-cream-200 text-sm leading-relaxed">
            Open to both resident guests and walk-in diners. Request an indoor or lawn table for
            breakfast, lunch or dinner.
          </p>
        </div>

        {submitted ? (
          <div className="bg-maroon-900 p-6 rounded-lg border border-gold-500/30 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-gold-400 mx-auto" />
            <h3 className="font-serif text-xl font-semibold">Table request received</h3>
            <p className="text-sm text-cream-200">
              Our Nimantran team will confirm your table shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleReserve} className="bg-white text-charcoal p-6 rounded-lg space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3.5 py-2.5 rounded-md border border-cream-300 text-sm"
              />
              <input
                required
                placeholder="Phone / WhatsApp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="px-3.5 py-2.5 rounded-md border border-cream-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3.5 py-2.5 rounded-md border border-cream-300 text-sm"
              />
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="px-3.5 py-2.5 rounded-md border border-cream-300 text-sm bg-white"
              >
                <option value="2">2 Guests</option>
                <option value="4">4 Guests</option>
                <option value="6">6 Guests</option>
                <option value="8">8+ Group</option>
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Preferences (Dal Baati Churma pre-order, lawn seating)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md border border-cream-300 text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-md bg-maroon-700 text-white font-semibold text-sm hover:bg-maroon-800 transition-colors"
            >
              {submitting ? "Sending..." : "Request Table"}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
