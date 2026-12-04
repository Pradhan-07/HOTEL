"use client";

import React, { useEffect, useState } from "react";
import { Lock, Trash2 } from "lucide-react";
import { useApp } from "@/components/Providers";

interface CalendarData {
  roomTypes: Array<{ id: string; name: string; totalUnits: number }>;
  bookings: Array<{
    id: string;
    bookingCode: string;
    roomTypeId: string;
    checkIn: string;
    checkOut: string;
    guest: { name: string };
    roomType: { name: string };
  }>;
  blocks: Array<{
    id: string;
    roomTypeId: string;
    startDate: string;
    endDate: string;
    reason: string;
    roomType: { name: string };
  }>;
}

export default function AdminCalendarPage() {
  const { showToast } = useApp();
  const [data, setData] = useState<CalendarData | null>(null);
  const [roomTypeId, setRoomTypeId] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10));
  const [reason, setReason] = useState("Maintenance / Deep Clean");

  const load = () => {
    fetch("/api/admin/calendar")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        if (!roomTypeId && d.roomTypes?.[0]) setRoomTypeId(d.roomTypes[0].id);
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomTypeId, startDate, endDate, reason }),
    });
    if (res.ok) {
      showToast("Dates blocked successfully (overbooking protection active)");
      load();
    }
  };

  const removeBlock = async (id: string) => {
    const res = await fetch(`/api/admin/calendar?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Block removed");
      load();
    }
  };

  if (!data) return <div className="p-6">Loading availability calendar...</div>;

  // Generate next 14 days
  const days = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900">
          Availability Calendar &amp; Room Blocks
        </h1>
        <p className="text-xs text-charcoal/70">
          14-day live occupancy grid across all 6 suite categories + maintenance block controls.
        </p>
      </div>

      {/* 14-day Timeline Matrix */}
      <div className="bg-white rounded-2xl border border-forest-900/10 shadow-sm overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-forest-900 text-cream-50">
            <tr>
              <th className="px-4 py-3 min-w-[180px]">Suite Category (Units)</th>
              {days.map((d) => (
                <th key={d.toISOString()} className="px-2 py-3 text-center min-w-[54px]">
                  <div>{d.toLocaleDateString("en-IN", { day: "2-digit" })}</div>
                  <div className="text-[10px] text-gold-400">
                    {d.toLocaleDateString("en-IN", { month: "short" })}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-forest-900/10">
            {data.roomTypes.map((rt) => (
              <tr key={rt.id}>
                <td className="px-4 py-3 font-semibold text-forest-900">
                  {rt.name}{" "}
                  <span className="text-charcoal/50 font-normal">({rt.totalUnits})</span>
                </td>
                {days.map((d) => {
                  const booked = data.bookings.filter(
                    (b) =>
                      b.roomTypeId === rt.id &&
                      new Date(b.checkIn) <= d &&
                      new Date(b.checkOut) > d
                  ).length;
                  const blocked = data.blocks.filter(
                    (bl) =>
                      bl.roomTypeId === rt.id &&
                      new Date(bl.startDate) <= d &&
                      new Date(bl.endDate) > d
                  ).length;
                  const avail = Math.max(0, rt.totalUnits - booked - blocked);
                  return (
                    <td key={d.toISOString()} className="px-1 py-2 text-center">
                      <div
                        className={`py-1.5 rounded-lg font-bold ${
                          avail === 0
                            ? "bg-red-100 text-red-700"
                            : blocked > 0
                            ? "bg-amber-100 text-amber-800"
                            : avail < rt.totalUnits
                            ? "bg-blue-50 text-blue-800"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                        title={`${avail} free / ${booked} booked / ${blocked} blocked`}
                      >
                        {avail}/{rt.totalUnits}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Block Dates Form + Active Blocks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={createBlock}
          className="bg-white p-6 rounded-2xl border border-forest-900/10 space-y-4"
        >
          <h2 className="font-serif text-lg font-semibold text-forest-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-gold-600" /> Block Dates / Maintenance Hold
          </h2>
          <select
            value={roomTypeId}
            onChange={(e) => setRoomTypeId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm bg-white"
          >
            {data.roomTypes.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
            />
          </div>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (e.g. Owner Hold, Lawn Event, Painting)"
            className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold"
          >
            Block Dates
          </button>
        </form>

        <div className="bg-white p-6 rounded-2xl border border-forest-900/10 space-y-3">
          <h2 className="font-serif text-lg font-semibold text-forest-900">Active Blocks</h2>
          {data.blocks.length === 0 ? (
            <p className="text-sm text-charcoal/60">No active maintenance or owner blocks.</p>
          ) : (
            data.blocks.map((bl) => (
              <div
                key={bl.id}
                className="p-3 rounded-xl bg-cream-100 flex items-center justify-between text-sm"
              >
                <div>
                  <p className="font-semibold text-forest-900">{bl.roomType.name}</p>
                  <p className="text-xs text-charcoal/70">
                    {bl.startDate.slice(0, 10)} → {bl.endDate.slice(0, 10)} • {bl.reason}
                  </p>
                </div>
                <button
                  onClick={() => removeBlock(bl.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                  aria-label="Remove block"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
