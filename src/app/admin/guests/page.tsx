"use client";

import React, { useEffect, useState } from "react";
import { Repeat, MessageCircle } from "lucide-react";
import { formatINR } from "@/lib/pricing";
import { useApp } from "@/components/Providers";

interface GuestCRM {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  city: string | null;
  isRepeat: boolean;
  notes: string | null;
  idProofType?: string | null;
  idProofNumber?: string | null;
  preCheckedIn?: boolean;
  bookings: Array<{ id: string; bookingCode: string; totalAmount: number; roomType: { name: string } }>;
}

export default function AdminGuestsPage() {
  const { showToast } = useApp();
  const [guests, setGuests] = useState<GuestCRM[]>([]);

  const load = () => {
    fetch("/api/admin/guests")
      .then((r) => r.json())
      .then((d) => {
        if (d.guests) setGuests(d.guests);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const toggleRepeat = async (g: GuestCRM) => {
    const res = await fetch("/api/admin/guests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: g.id, isRepeat: !g.isRepeat }),
    });
    if (res.ok) {
      showToast(`Updated VIP/Repeat status for ${g.name}`);
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900">
          Guests CRM
        </h1>
        <p className="text-xs text-charcoal/70">
          Track repeat guests, lifetime spend, preferences, and send 1-click WhatsApp offers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {guests.map((g) => {
          const totalSpend = g.bookings.reduce((s, b) => s + b.totalAmount, 0);
          return (
            <div
              key={g.id}
              className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-forest-900">{g.name}</h2>
                  <p className="text-xs text-charcoal/60">
                    {g.phone} • {g.city || "India"}
                  </p>
                </div>
                <button
                  onClick={() => toggleRepeat(g)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 ${
                    g.isRepeat
                      ? "bg-gold-100 text-gold-600"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Repeat className="w-3 h-3" /> {g.isRepeat ? "Repeat VIP" : "Standard"}
                </button>
              </div>

              <div className="text-xs bg-cream-100 p-3 rounded-xl flex justify-between">
                <span>Stays: <strong>{g.bookings.length}</strong></span>
                <span>Total Spend: <strong>{formatINR(totalSpend)}</strong></span>
              </div>

              {g.preCheckedIn && (
                <div className="text-xs px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 font-medium">
                  Pre-Checked-In ({g.idProofType}: {g.idProofNumber})
                </div>
              )}

              {g.notes && <p className="text-xs text-charcoal/75 italic">{g.notes}</p>}

              <a
                href={`https://wa.me/${g.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                  `Namaste ${g.name}! Warm greetings from Hotel Toppers Corner, Mount Abu. As a valued guest, enjoy 15% off your next stay with code WINTERABU15.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" /> Send Birthday / Repeat Offer on WhatsApp
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
