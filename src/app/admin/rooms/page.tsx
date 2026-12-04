"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useApp } from "@/components/Providers";

interface RoomAdmin {
  id: string;
  name: string;
  basePrice: number;
  weekendPrice: number;
  peakPrice: number;
  minStay: number;
  taxPercent: number;
  totalUnits: number;
}

export default function AdminRoomsPage() {
  const { showToast } = useApp();
  const [rooms, setRooms] = useState<RoomAdmin[]>([]);

  useEffect(() => {
    fetch("/api/admin/rooms")
      .then((r) => r.json())
      .then((d) => {
        if (d.rooms) setRooms(d.rooms);
      });
  }, []);

  const updateField = (id: string, field: keyof RoomAdmin, val: number) => {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  const saveRoom = async (room: RoomAdmin) => {
    const res = await fetch("/api/admin/rooms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(room),
    });
    if (res.ok) {
      showToast(`Saved rates for ${room.name}`);
    } else {
      showToast("Failed to save room rates", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900">
          Rooms &amp; Seasonal Rates
        </h1>
        <p className="text-xs text-charcoal/70">
          Update weekday, weekend, and peak season (Diwali / Summer / New Year) tariffs instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {rooms.map((r) => (
          <div
            key={r.id}
            className="bg-white p-6 rounded-2xl border border-forest-900/10 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-forest-900">{r.name}</h2>
              <span className="text-xs px-2.5 py-1 rounded-full bg-forest-50 text-forest-800 font-semibold">
                {r.totalUnits} Units
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-semibold text-charcoal/70 block mb-1">Base (₹)</label>
                <input
                  type="number"
                  value={r.basePrice}
                  onChange={(e) => updateField(r.id, "basePrice", Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-forest-900/15 font-semibold"
                />
              </div>
              <div>
                <label className="font-semibold text-charcoal/70 block mb-1">Weekend (₹)</label>
                <input
                  type="number"
                  value={r.weekendPrice}
                  onChange={(e) => updateField(r.id, "weekendPrice", Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-forest-900/15 font-semibold"
                />
              </div>
              <div>
                <label className="font-semibold text-charcoal/70 block mb-1">Peak (₹)</label>
                <input
                  type="number"
                  value={r.peakPrice}
                  onChange={(e) => updateField(r.id, "peakPrice", Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-forest-900/15 font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-charcoal/70 block mb-1">Min Stay (Nights)</label>
                <input
                  type="number"
                  min={1}
                  value={r.minStay}
                  onChange={(e) => updateField(r.id, "minStay", Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-forest-900/15"
                />
              </div>
              <div>
                <label className="font-semibold text-charcoal/70 block mb-1">GST (%)</label>
                <input
                  type="number"
                  value={r.taxPercent}
                  onChange={(e) => updateField(r.id, "taxPercent", Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-forest-900/15"
                />
              </div>
            </div>

            <button
              onClick={() => saveRoom(r)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-xs font-semibold hover:bg-forest-700"
            >
              <Save className="w-3.5 h-3.5" /> Save Changes
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
