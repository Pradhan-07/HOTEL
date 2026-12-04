import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { MapPin, Compass, Music, Plane } from "lucide-react";
import { ATTRACTIONS } from "@/lib/hotel-data";

const MountAbuMap = dynamic(
  () => import("@/components/MountAbuMap").then((m) => m.MountAbuMap),
  { ssr: false, loading: () => <div className="h-[380px] rounded-lg bg-cream-200 animate-pulse" /> }
);

export const metadata = {
  title: "Experiences & Local Attractions",
  description:
    "Skydiving near Mount Abu, live acoustic bonfire evenings, Nakki Lake, Dilwara Temples, and Aravalli trekking trails from Hotel Toppers Corner.",
};

export default function ExperiencesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gold-600">
          Curated Aravalli Moments
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900 mt-2">
          Experiences &amp; Local Attractions
        </h1>
        <p className="mt-3 text-charcoal/80 max-w-2xl">
          Whether you seek high-adrenaline skydiving, peaceful morning walks by Nakki Lake, or
          starlit acoustic evenings on our 1.2-acre lawn, everything is within effortless reach.
        </p>
      </div>

      {/* Signature Experiences */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        <div className="bg-white rounded-2xl overflow-hidden border border-forest-900/10 shadow-sm">
          <div className="relative h-52">
            <Image
              src="/images/skydiving.webp"
              alt="Skydiving in Mount Abu"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
          <div className="p-6">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-gold-600 uppercase">
              <Plane className="w-3.5 h-3.5" /> Adventure
            </span>
            <h2 className="font-serif text-xl font-semibold text-forest-900 mt-1">
              Skydiving Near Mount Abu
            </h2>
            <p className="text-sm text-charcoal/75 mt-2">
              Experience tandem skydiving over the Aravalli range. Our front desk coordinates
              priority slots &amp; transfers.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl overflow-hidden border border-forest-900/10 shadow-sm">
          <div className="relative h-52">
            <Image
              src="/images/campfire-night.webp"
              alt="Campfire Acoustic Nights"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
          <div className="p-6">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-gold-600 uppercase">
              <Music className="w-3.5 h-3.5" /> Evenings
            </span>
            <h2 className="font-serif text-xl font-semibold text-forest-900 mt-1">
              Live Acoustic &amp; Bonfire Nights
            </h2>
            <p className="text-sm text-charcoal/75 mt-2">
              Unwind by crackling garden bonfires with live guitar melodies and hot Mewari starters.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl overflow-hidden border border-forest-900/10 shadow-sm">
          <div className="relative h-52">
            <Image
              src="/images/hero-lawn-2.jpg"
              alt="Aravalli Trekking & Nature"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
          <div className="p-6">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-gold-600 uppercase">
              <Compass className="w-3.5 h-3.5" /> Nature
            </span>
            <h2 className="font-serif text-xl font-semibold text-forest-900 mt-1">
              Aravalli Trails &amp; Birdwatching
            </h2>
            <p className="text-sm text-charcoal/75 mt-2">
              Start your morning right from our dam-facing lawns or trek up to Guru Shikhar &amp;
              Sunset Point.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Map + Distances */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-4">
            Interactive Mount Abu Map
          </h2>
          <MountAbuMap />
        </div>
        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-4">
            Distances from Hotel
          </h2>
          {ATTRACTIONS.slice(1).map((a) => (
            <div
              key={a.name}
              className="bg-white p-4 rounded-xl border border-forest-900/10 flex items-start justify-between gap-3"
            >
              <div>
                <p className="font-semibold text-forest-900 text-sm flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-gold-600 shrink-0" />
                  {a.name}
                </p>
                <p className="text-xs text-charcoal/70 mt-1">{a.description}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-forest-50 text-forest-800 text-xs font-bold">
                  {a.distance}
                </span>
                <p className="text-[11px] text-charcoal/60 mt-1">{a.driveTime}</p>
              </div>
            </div>
          ))}
          <Link
            href="/book"
            className="block text-center mt-4 py-3 rounded-xl bg-forest-800 text-cream-50 font-semibold text-sm hover:bg-forest-700 transition"
          >
            Plan Your Mount Abu Stay →
          </Link>
        </div>
      </div>
    </div>
  );
}
