import { getSiteContentMap } from "@/lib/site-content";
import Link from "next/link";
import { Wifi, Clock, Phone, Utensils, QrCode } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "In-Room QR & Guest Info",
  description: "Quick access to Nimantran menu, Wi-Fi, check-out timings and reception.",
};

export default async function QrInfoPage() {
  const { settings } = await getSiteContentMap();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";
  const menuQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    `${baseUrl}/dining`
  )}`;
  const preCheckInQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
    `${baseUrl}/pre-checkin`
  )}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal">
          In-Room Guest Info &amp; QR Codes
        </h1>
        <p className="text-sm text-muted mt-2">
          Print these cards for guest rooms and Nimantran tables for instant mobile access.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg border border-cream-300 shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-2 text-maroon-700 font-semibold text-sm">
            <Utensils className="w-4 h-4" /> Nimantran Restaurant Menu
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={menuQrUrl}
            alt="QR Code for Nimantran Menu"
            width={180}
            height={180}
            className="rounded border border-cream-300 p-2 bg-white"
          />
          <p className="text-xs text-muted">
            Scan to view our live Mewari &amp; multi-cuisine menu and reserve a lawn table.
          </p>
          <Link href="/dining" className="text-xs font-semibold text-maroon-700 underline">
            Open /dining
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg border border-cream-300 shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-2 text-maroon-700 font-semibold text-sm">
            <QrCode className="w-4 h-4" /> Express Pre-Check-In &amp; Room Info
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preCheckInQrUrl}
            alt="QR Code for Digital Pre-Check-In"
            width={180}
            height={180}
            className="rounded border border-cream-300 p-2 bg-white"
          />
          <p className="text-xs text-muted">
            Scan to complete digital ID check-in before arrival.
          </p>
          <Link href="/pre-checkin" className="text-xs font-semibold text-maroon-700 underline">
            Open /pre-checkin
          </Link>
        </div>
      </div>

      <div className="bg-maroon-800 text-white rounded-lg p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
        <div className="flex items-start gap-3">
          <Wifi className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Complimentary Wi-Fi</p>
            <p className="text-xs text-cream-200 mt-0.5">
              Network: ToppersCorner_Guest (Password at reception)
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Clock className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Timings</p>
            <p className="text-xs text-cream-200 mt-0.5">
              Check-in: {settings.checkInTime} · Check-out: {settings.checkOutTime}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Phone className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Call Reception</p>
            <p className="text-xs text-cream-200 mt-0.5">
              {settings.phone1} / {settings.phone2}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
