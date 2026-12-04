"use client";

import React, { useState } from "react";
import Image from "next/image";
import { CheckCircle2, Users, Sparkles, Utensils } from "lucide-react";
import { useApp } from "@/components/Providers";

export default function WeddingsPage() {
  const { showToast } = useApp();
  const [type, setType] = useState<"WEDDING" | "EVENT">("WEDDING");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState("120");
  const [budget, setBudget] = useState("₹4,00,000 – ₹7,00,000");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          name,
          phone,
          email,
          eventDate,
          guestCount: Number(guestCount),
          budget,
          message,
        }),
      });
      if (res.ok) {
        setDone(true);
        showToast("Event enquiry saved! Our celebrations team will contact you shortly.");
      } else {
        showToast("Please fill in your name, phone, and event details.", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold-600">
            1.2-Acre Dam-Facing Lawn Venue
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900 mt-2">
            Weddings, Sangeet &amp; Corporate Retreats
          </h1>
          <p className="mt-4 text-charcoal/80 leading-relaxed">
            Celebrate amidst the verdant Aravalli Range. With 1.2 acres of manicured dam-facing
            lawns, 14 handcrafted suites (Tree House, Glass Gazebo, Caravans &amp; Family Rooms),
            and Nimantran&apos;s authentic Rajasthani catering, your entire celebration happens
            effortlessly under one roof.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-2xl bg-white border border-forest-900/10">
              <p className="font-serif text-2xl font-bold text-forest-900">1.2 Acre</p>
              <p className="text-xs text-charcoal/70">Open Lawn</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-forest-900/10">
              <p className="font-serif text-2xl font-bold text-forest-900">250+</p>
              <p className="text-xs text-charcoal/70">Event Capacity</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-forest-900/10">
              <p className="font-serif text-2xl font-bold text-forest-900">14 Suites</p>
              <p className="text-xs text-charcoal/70">Full Buyout</p>
            </div>
          </div>
        </div>
        <div className="relative h-80 sm:h-96 rounded-xl overflow-hidden shadow-md border border-cream-300">
          <Image
            src="/images/hero-lawn-1.webp"
            alt="Hotel Toppers Corner 1.2 acre wedding lawn"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </div>

      {/* Packages */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: "Intimate Resort Buyout Wedding",
            icon: Sparkles,
            cap: "Up to 150 Guests • 2 Days",
            desc: "Exclusive access to all 14 rooms, 1.2-acre lawn, Mehndi/Sangeet acoustic setup & Nimantran catering.",
          },
          {
            title: "Grand Lawn Reception",
            icon: Users,
            cap: "150 – 250 Guests",
            desc: "Dam-facing floral stage, warm lighting across botanical paths, valet parking & custom Rajasthani feast.",
          },
          {
            title: "Corporate Offsite & Retreat",
            icon: Utensils,
            cap: "20 – 60 Delegates",
            desc: "High-speed Wi-Fi, outdoor breakout lawns, team-building treks, skydiving & evening bonfire.",
          },
        ].map((pkg) => (
          <div key={pkg.title} className="bg-white p-7 rounded-2xl border border-forest-900/10 shadow-sm">
            <pkg.icon className="w-7 h-7 text-gold-600 mb-3" />
            <h3 className="font-serif text-xl font-semibold text-forest-900">{pkg.title}</h3>
            <p className="text-xs font-bold text-gold-600 mt-1">{pkg.cap}</p>
            <p className="text-sm text-charcoal/75 mt-3 leading-relaxed">{pkg.desc}</p>
          </div>
        ))}
      </div>

      {/* Enquiry Form */}
      <div className="bg-forest-900 text-cream-50 rounded-3xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
            Custom Event Proposal
          </p>
          <h2 className="font-serif text-3xl font-semibold mt-2">
            Request Your Wedding or Event Quote
          </h2>
          <p className="mt-3 text-cream-200 text-sm leading-relaxed">
            Share your preferred dates and guest count. Your enquiry goes directly to our owner
            dashboard for a fast, personalized quote.
          </p>
        </div>

        {done ? (
          <div className="bg-forest-800 p-8 rounded-2xl border border-gold-500/30 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-gold-400 mx-auto" />
            <h3 className="font-serif text-2xl font-semibold">Enquiry Received!</h3>
            <p className="text-sm text-cream-200">
              Our events team will reach out within 2 hours with availability &amp; packages.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white text-charcoal p-6 rounded-2xl space-y-3">
            <div className="flex gap-2">
              {(["WEDDING", "EVENT"] as const).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setType(t)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border ${
                    type === t
                      ? "bg-forest-800 text-cream-50 border-forest-800"
                      : "bg-cream-50 text-forest-900 border-forest-900/15"
                  }`}
                >
                  {t === "WEDDING" ? "Wedding / Social" : "Corporate / Retreat"}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
              />
              <input
                required
                placeholder="Phone / WhatsApp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="email"
                placeholder="Email (optional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
              />
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
              />
              <input
                type="number"
                placeholder="Guests"
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
              />
            </div>
            <input
              placeholder="Estimated Budget (e.g. ₹4,00,000 – ₹7,00,000)"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Tell us about your event vision (lawn setup, rooms needed, catering)..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-forest-800 text-cream-50 font-semibold text-sm hover:bg-forest-700 transition"
            >
              {submitting ? "Submitting..." : "Send Event Enquiry"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
