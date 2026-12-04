"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import {
  TrendingUp,
  BedDouble,
  IndianRupee,
  Inbox,
  ShieldCheck,
  CalendarCheck,
} from "lucide-react";
import { formatINR } from "@/lib/pricing";

interface OverviewData {
  kpis: {
    checkInsToday: number;
    checkOutsToday: number;
    occupiedTonight: number;
    totalRooms: number;
    occupancyRate: number;
    revenueToday: number;
    revenueWeek: number;
    revenueMonth: number;
    totalRevenue: number;
    adr: number;
    revPar: number;
    pendingLeads: number;
    pendingReviews: number;
    commissionSaved: number;
    commissionPercent?: number;
    ownerWhatsapp?: string;
    checkInsTomorrow?: number;
    directRevenue: number;
    directBookingsCount: number;
    totalBookings: number;
  };
  charts: {
    monthlyTrend: Array<{ month: string; revenue: number; bookings: number; occupancy: number }>;
    sources: Array<{ source: string; count: number; revenue: number }>;
  };
  recentBookings: Array<{
    id: string;
    bookingCode: string;
    checkIn: string;
    totalAmount: number;
    status: string;
    source: string;
    guest: { name: string; phone: string };
    roomType: { name: string };
  }>;
}

export default function AdminOverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => {
        if (!r.ok) {
          router.replace("/admin/login");
          return null;
        }
        return fetch("/api/admin/overview").then((res) => res.json());
      })
      .then((d) => {
        if (d && d.kpis) setData(d);
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading || !data) {
    return (
      <div className="space-y-4">
        <div className="h-28 rounded-2xl bg-cream-200 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-cream-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const { kpis, charts, recentBookings } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900">
            Executive Overview
          </h1>
          <p className="text-xs text-charcoal/70">
            Live property metrics across 14 boutique units • Hotel Toppers Corner, Mount Abu
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`https://wa.me/${kpis.ownerWhatsapp || "919928400300"}?text=${encodeURIComponent(
              `Daily Summary — Hotel Toppers Corner:\n• Occupancy: ${kpis.occupancyRate}% (${kpis.occupiedTonight}/${kpis.totalRooms} rooms)\n• Check-ins Today: ${kpis.checkInsToday} | Tomorrow: ${kpis.checkInsTomorrow || 0}\n• Pending Leads: ${kpis.pendingLeads}\n• Month Revenue: ${formatINR(kpis.revenueMonth)}\n• Direct Booking Savings: ${formatINR(kpis.commissionSaved)}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 w-fit"
          >
            Send Daily Summary (WhatsApp)
          </a>
          <Link
            href="/admin/bookings"
            className="px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-xs font-semibold hover:bg-forest-700 w-fit"
          >
            + Add Walk-in / Phone Booking
          </Link>
        </div>
      </div>

      {/* Prominent Commission Saved Widget */}
      <div className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 text-cream-50 rounded-2xl p-6 border border-gold-500/40 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-gold-500/20 text-gold-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Direct Booking Savings ({kpis.commissionPercent || 18}% OTA Commission Saved)
            </p>
            <p className="font-serif text-3xl sm:text-4xl font-bold text-white mt-1">
              {formatINR(kpis.commissionSaved)}
            </p>
            <p className="text-xs text-cream-200 mt-1">
              Saved across {kpis.directBookingsCount} direct bookings via Website, Aravi &amp; Desk ({formatINR(kpis.directRevenue)}).
            </p>
          </div>
        </div>
        <Link
          href="/admin/reports"
          className="px-5 py-2.5 rounded-xl bg-gold-500 text-forest-900 font-semibold text-xs shrink-0 hover:bg-gold-400 transition"
        >
          View Financial Reports →
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm">
          <div className="flex items-center justify-between text-xs text-charcoal/70 font-semibold">
            <span>Today&apos;s Arrivals / Departures</span>
            <CalendarCheck className="w-4 h-4 text-gold-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-forest-900 mt-2">
            {kpis.checkInsToday} In / {kpis.checkOutsToday} Out
          </p>
          <p className="text-xs text-charcoal/60 mt-1">
            {kpis.occupiedTonight} of {kpis.totalRooms} rooms occupied tonight
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm">
          <div className="flex items-center justify-between text-xs text-charcoal/70 font-semibold">
            <span>Occupancy &amp; RevPAR</span>
            <BedDouble className="w-4 h-4 text-gold-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-forest-900 mt-2">
            {kpis.occupancyRate}% Occupied
          </p>
          <p className="text-xs text-charcoal/60 mt-1">
            ADR: {formatINR(kpis.adr)} • RevPAR: {formatINR(kpis.revPar)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm">
          <div className="flex items-center justify-between text-xs text-charcoal/70 font-semibold">
            <span>Revenue (Month / Total)</span>
            <IndianRupee className="w-4 h-4 text-gold-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-forest-900 mt-2">
            {formatINR(kpis.revenueMonth)}
          </p>
          <p className="text-xs text-charcoal/60 mt-1">
            Week: {formatINR(kpis.revenueWeek)} • Total: {formatINR(kpis.totalRevenue)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-forest-900/10 shadow-sm">
          <div className="flex items-center justify-between text-xs text-charcoal/70 font-semibold">
            <span>Pending Enquiries &amp; Reviews</span>
            <Inbox className="w-4 h-4 text-gold-600" />
          </div>
          <p className="font-serif text-2xl font-bold text-forest-900 mt-2">
            {kpis.pendingLeads} Leads
          </p>
          <p className="text-xs text-charcoal/60 mt-1">
            {kpis.pendingReviews} reviews awaiting moderation
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-forest-900/10 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-semibold text-forest-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-gold-600" /> Monthly Revenue Trend
            </h2>
            <span className="text-xs text-charcoal/60">Last 4 Months (Demo Data)</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#1d3b2b"
                  fill="#c59b4f"
                  fillOpacity={0.25}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-forest-900/10 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-semibold text-forest-900">
              Booking Sources
            </h2>
            <span className="text-xs text-charcoal/60">Direct vs OTA</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.sources}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="source" fontSize={11} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#1d3b2b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="bg-white rounded-2xl border border-forest-900/10 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-forest-900/10 flex items-center justify-between">
          <h2 className="font-serif text-lg font-semibold text-forest-900">Recent Reservations</h2>
          <Link href="/admin/bookings" className="text-xs font-semibold text-gold-600 hover:underline">
            View All Bookings →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-cream-100 text-xs uppercase text-forest-900">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Guest</th>
                <th className="px-5 py-3">Suite</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/10">
              {recentBookings.map((b) => (
                <tr key={b.id} className="hover:bg-cream-50">
                  <td className="px-5 py-3 font-semibold text-forest-900">{b.bookingCode}</td>
                  <td className="px-5 py-3">
                    <p className="font-medium">{b.guest.name}</p>
                    <p className="text-xs text-charcoal/60">{b.guest.phone}</p>
                  </td>
                  <td className="px-5 py-3">{b.roomType.name}</td>
                  <td className="px-5 py-3 text-xs font-semibold">{b.source}</td>
                  <td className="px-5 py-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-forest-50 text-forest-800">
                      {b.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-semibold">{formatINR(b.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
