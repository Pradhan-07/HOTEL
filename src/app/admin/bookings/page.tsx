"use client";

import React, { useEffect, useState } from "react";
import { Download, Plus, Printer, Search, X } from "lucide-react";
import { formatINR } from "@/lib/pricing";
import { downloadBookingInvoicePdf, InvoiceBooking } from "@/lib/invoice-pdf";
import { useApp } from "@/components/Providers";

interface BookingRow extends InvoiceBooking {
  id: string;
  status: string;
  source: string;
  roomTypeId: string;
  isDemo: boolean;
}

interface RoomOption {
  id: string;
  name: string;
}

export default function AdminBookingsPage() {
  const { showToast } = useApp();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  // Manual booking form
  const today = new Date().toISOString().slice(0, 10);
  const tmrw = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [roomTypeId, setRoomTypeId] = useState("");
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tmrw);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [source, setSource] = useState<"WALK_IN" | "PHONE" | "WHATSAPP" | "OTA">("WALK_IN");

  const loadData = async () => {
    const [bRes, rRes] = await Promise.all([
      fetch(`/api/bookings?status=${statusFilter}&q=${encodeURIComponent(search)}`),
      fetch("/api/admin/rooms"),
    ]);
    const bData = await bRes.json();
    const rData = await rRes.json();
    if (bData.bookings) setBookings(bData.bookings);
    if (rData.rooms) {
      setRooms(rData.rooms);
      if (!roomTypeId && rData.rooms[0]) setRoomTypeId(rData.rooms[0].id);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Booking status updated to ${status}`);
      loadData();
    }
  };

  const createManualBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomTypeId,
        checkIn,
        checkOut,
        guestName,
        guestPhone,
        source,
        paymentMethod: "MANUAL",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(`Manual booking ${data.booking.bookingCode} created!`);
      setModalOpen(false);
      setGuestName("");
      setGuestPhone("");
      loadData();
    } else {
      showToast(data.error || "Could not create booking", "error");
    }
  };

  const exportCsv = () => {
    const header = "Code,Guest,Phone,Suite,CheckIn,CheckOut,Source,Status,TotalINR\n";
    const lines = bookings
      .map(
        (b) =>
          `${b.bookingCode},"${b.guest.name}",${b.guest.phone},"${b.roomType.name}",${b.checkIn.slice(
            0,
            10
          )},${b.checkOut.slice(0, 10)},${b.source},${b.status},${b.totalAmount}`
      )
      .join("\n");
    const blob = new Blob([header + lines], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "toppers-corner-bookings.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900">
            Bookings Management
          </h1>
          <p className="text-xs text-charcoal/70">
            Search, update check-in status, add walk-ins, export CSV, or print PDF invoices.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-forest-900/20 bg-white text-xs font-semibold hover:bg-cream-50"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-xs font-semibold hover:bg-forest-700"
          >
            <Plus className="w-3.5 h-3.5" /> Manual Booking
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-forest-900/10 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-charcoal/50" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadData()}
            placeholder="Search by HTC code, guest name, or phone..."
            className="flex-1 text-sm focus:outline-none"
          />
          <button
            onClick={loadData}
            className="px-3 py-1.5 rounded-lg bg-forest-50 text-forest-900 text-xs font-semibold"
          >
            Search
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["ALL", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "PENDING", "CANCELLED"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                statusFilter === st
                  ? "bg-forest-800 text-cream-50"
                  : "bg-cream-100 text-forest-900 hover:bg-cream-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-forest-900/10 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-cream-100 text-xs uppercase text-forest-900">
            <tr>
              <th className="px-4 py-3">Booking</th>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Suite</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest-900/10">
            {bookings.map((b) => (
              <tr key={b.id} className="hover:bg-cream-50">
                <td className="px-4 py-3">
                  <p className="font-semibold text-forest-900">{b.bookingCode}</p>
                  {b.isDemo && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                      Demo Data
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium">{b.guest.name}</p>
                  <p className="text-xs text-charcoal/60">{b.guest.phone}</p>
                </td>
                <td className="px-4 py-3">
                  {b.roomType.name}
                  {b.roomUnit ? ` (${b.roomUnit.unitNumber})` : ""}
                </td>
                <td className="px-4 py-3 text-xs">
                  {b.checkIn.slice(0, 10)} → {b.checkOut.slice(0, 10)}
                </td>
                <td className="px-4 py-3 text-xs font-semibold">{b.source}</td>
                <td className="px-4 py-3">
                  <select
                    value={b.status}
                    onChange={(e) => updateStatus(b.id, e.target.value)}
                    className="px-2 py-1 rounded-lg border border-forest-900/15 text-xs font-semibold bg-white"
                  >
                    {["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right font-semibold">{formatINR(b.totalAmount)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => downloadBookingInvoicePdf(b)}
                    className="p-1.5 rounded-lg hover:bg-forest-50 text-forest-800"
                    title="Download PDF Invoice"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Manual Booking Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-forest-900">
                Add Manual / Walk-In Booking
              </h2>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={createManualBooking} className="space-y-3">
              <select
                value={roomTypeId}
                onChange={(e) => setRoomTypeId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm bg-white"
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
                />
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
                />
              </div>
              <input
                required
                placeholder="Guest Full Name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
              />
              <input
                required
                placeholder="Phone Number"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
              />
              <select
                value={source}
                onChange={(e) =>
                  setSource(e.target.value as "WALK_IN" | "PHONE" | "WHATSAPP" | "OTA")
                }
                className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm bg-white"
              >
                <option value="WALK_IN">Walk-In</option>
                <option value="PHONE">Phone Call</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="OTA">OTA (MMT/Goibibo)</option>
              </select>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-forest-800 text-cream-50 font-semibold text-sm"
              >
                Confirm Booking
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
