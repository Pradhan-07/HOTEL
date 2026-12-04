"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { jsPDF } from "jspdf";
import { formatINR } from "@/lib/pricing";

interface ReportData {
  kpis: {
    totalRevenue: number;
    commissionSaved: number;
    adr: number;
    occupancyRate: number;
    totalBookings: number;
  };
  charts: {
    monthlyTrend: Array<{ month: string; revenue: number; bookings: number; occupancy: number }>;
    topRooms: Array<{ name: string; bookings: number; revenue: number }>;
  };
}

export default function AdminReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => setData(d));
  }, []);

  if (!data) return <div className="p-6">Loading financial reports...</div>;

  const exportPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Hotel Toppers Corner - Executive Revenue Report", 14, 20);
    doc.setFontSize(11);
    doc.text(`Total Bookings: ${data.kpis.totalBookings}`, 14, 35);
    doc.text(`Total Revenue: INR ${data.kpis.totalRevenue.toLocaleString("en-IN")}`, 14, 43);
    doc.text(`OTA Commission Saved (18%): INR ${data.kpis.commissionSaved.toLocaleString("en-IN")}`, 14, 51);
    doc.text(`ADR: INR ${data.kpis.adr.toLocaleString("en-IN")}`, 14, 59);

    let y = 75;
    doc.setFontSize(13);
    doc.text("Top Performing Suites", 14, y);
    y += 10;
    doc.setFontSize(10);
    data.charts.topRooms.forEach((r) => {
      doc.text(`${r.name}: ${r.bookings} bookings — INR ${r.revenue.toLocaleString("en-IN")}`, 14, y);
      y += 8;
    });
    doc.save("Hotel-Toppers-Corner-Report.pdf");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900">
            Financial &amp; Occupancy Reports
          </h1>
          <p className="text-xs text-charcoal/70">
            Monthly revenue, top-performing room categories, and downloadable PDF summary.
          </p>
        </div>
        <button
          onClick={exportPdf}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-800 text-cream-50 text-xs font-semibold hover:bg-forest-700"
        >
          <Download className="w-4 h-4 text-gold-400" /> Export PDF Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-forest-900/10">
          <h2 className="font-serif text-lg font-semibold text-forest-900 mb-4">
            Monthly Revenue Breakdown
          </h2>
          <div className="space-y-3 text-sm">
            {data.charts.monthlyTrend.map((m) => (
              <div
                key={m.month}
                className="flex items-center justify-between p-3 rounded-xl bg-cream-100"
              >
                <span className="font-semibold text-forest-900">{m.month}</span>
                <span className="text-xs text-charcoal/70">{m.bookings} bookings</span>
                <span className="font-bold text-forest-900">{formatINR(m.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-forest-900/10">
          <h2 className="font-serif text-lg font-semibold text-forest-900 mb-4">
            Top Performing Room Categories
          </h2>
          <div className="space-y-3 text-sm">
            {data.charts.topRooms.map((r) => (
              <div
                key={r.name}
                className="flex items-center justify-between p-3 rounded-xl bg-cream-100"
              >
                <div>
                  <p className="font-semibold text-forest-900">{r.name}</p>
                  <p className="text-xs text-charcoal/65">{r.bookings} reservations</p>
                </div>
                <span className="font-bold text-forest-900">{formatINR(r.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
