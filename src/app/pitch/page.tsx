import Link from "next/link";
import { Check, X, TrendingUp, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";

export const metadata = {
  title: "Owner Pitch: Before vs After Transformation",
  description:
    "See how transforming Hotel Toppers Corner from a static brochure site into a dynamic direct-booking & hotel management platform saves 18% OTA commissions.",
};

export default function PitchPage() {
  const rows = [
    {
      feature: "Room Reservations",
      before: "Static inquiry form / phone tag — guests bounce to MakeMyTrip or Goibibo",
      after: "Live 4-step direct booking engine with real-time room availability & instant GST invoice",
    },
    {
      feature: "OTA Commission Cost",
      before: "18%–22% lost per booking on OTAs (₹1,000+ lost on every ₹5,500 stay)",
      after: "0% commission on direct bookings + DIRECT10 promo code & Commission Saved tracker",
    },
    {
      feature: "Operations & Front Desk",
      before: "Manual registers / spreadsheets, risk of double-booking Tree House or Gazebo",
      after: "Full Admin PMS: Availability calendar, overbooking lock, housekeeping & Guests CRM",
    },
    {
      feature: "Wedding & Nimantran Leads",
      before: "Scattered WhatsApp messages & missed follow-ups",
      after: "Structured Lead Pipeline (New → Contacted → Quoted → Won) + 1-click WhatsApp reply",
    },
    {
      feature: "24/7 Guest Support",
      before: "Missed calls at night for pet policy, check-in timings & tariffs",
      after: "AI Concierge Chatbot + Bilingual (English/Hindi) + instant WhatsApp booking summary",
    },
    {
      feature: "SEO & Speed",
      before: "WordPress heavy bundle, generic meta tags",
      after: "Next.js 14 App Router, WebP images, JSON-LD Hotel/FAQ schema, Mount Abu local SEO",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="text-center max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gold-100 text-gold-600 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> Executive Owner Pitch Demo
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900 mt-3">
          From Static Brochure to Direct-Booking Revenue Engine
        </h1>
        <p className="mt-3 text-charcoal/80">
          Built specifically for <strong>Hotel Toppers Corner, Mount Abu</strong> — keeping your
          exact rooms, Nimantran dining, and 1.2-acre lawn charm while automating bookings &amp;
          operations.
        </p>
      </div>

      {/* ROI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-forest-900 text-cream-50 p-7 rounded-2xl border border-gold-500/30">
          <TrendingUp className="w-7 h-7 text-gold-400 mb-3" />
          <p className="font-serif text-3xl font-bold text-gold-400">18% Saved</p>
          <p className="text-sm font-semibold mt-1">On Every Direct Booking</p>
          <p className="text-xs text-cream-300 mt-2">
            Just 15 direct bookings/month saves ~₹20,000+ in OTA commissions every single month.
          </p>
        </div>

        <div className="bg-white p-7 rounded-2xl border border-forest-900/10 shadow-sm">
          <ShieldCheck className="w-7 h-7 text-emerald-700 mb-3" />
          <p className="font-serif text-3xl font-bold text-forest-900">Zero Overbooking</p>
          <p className="text-sm font-semibold mt-1">Live Unit Inventory Lock</p>
          <p className="text-xs text-charcoal/70 mt-2">
            Real-time room unit tracking across all 14 suites, walk-ins, and maintenance blocks.
          </p>
        </div>

        <div className="bg-white p-7 rounded-2xl border border-forest-900/10 shadow-sm">
          <Sparkles className="w-7 h-7 text-gold-600 mb-3" />
          <p className="font-serif text-3xl font-bold text-forest-900">1-Click Control</p>
          <p className="text-sm font-semibold mt-1">No Developer Needed</p>
          <p className="text-xs text-charcoal/70 mt-2">
            Update seasonal rates (Diwali/Summer), coupons, FAQs, and housekeeping right from /admin.
          </p>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-white rounded-2xl border border-forest-900/10 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 bg-forest-900 text-cream-50 text-xs font-bold uppercase tracking-wider p-4">
          <div className="md:col-span-3">Capability</div>
          <div className="md:col-span-4 text-red-300">Before (Static WordPress)</div>
          <div className="md:col-span-5 text-gold-400">After (New Dynamic Platform)</div>
        </div>
        <div className="divide-y divide-forest-900/10">
          {rows.map((r) => (
            <div key={r.feature} className="grid grid-cols-1 md:grid-cols-12 p-5 gap-4 items-center text-sm">
              <div className="md:col-span-3 font-serif font-semibold text-forest-900">{r.feature}</div>
              <div className="md:col-span-4 flex items-start gap-2 text-charcoal/70">
                <X className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{r.before}</span>
              </div>
              <div className="md:col-span-5 flex items-start gap-2 text-forest-900 font-medium">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{r.after}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Try Both Flows */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/book"
          className="px-7 py-3.5 rounded-full bg-forest-800 text-cream-50 font-semibold text-sm hover:bg-forest-700 transition flex items-center gap-2"
        >
          Try Guest Booking Flow <ArrowRight className="w-4 h-4 text-gold-400" />
        </Link>
        <Link
          href="/admin/login"
          className="px-7 py-3.5 rounded-full bg-gold-500 text-forest-900 font-semibold text-sm hover:bg-gold-400 transition flex items-center gap-2"
        >
          Open Hotel Admin Dashboard <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
