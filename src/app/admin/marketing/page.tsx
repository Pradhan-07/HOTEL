"use client";

import React, { useEffect, useState } from "react";
import { Plus, Save } from "lucide-react";
import { useApp } from "@/components/Providers";

interface CouponItem {
  id: string;
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  active: boolean;
}

interface PackageItem {
  id: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  active: boolean;
}

export default function AdminMarketingPage() {
  const { showToast } = useApp();
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [packages, setPackages] = useState<PackageItem[]>([]);

  // Site Content Editors
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [heroImage, setHeroImage] = useState("/images/hero-lawn-1.webp");
  const [topBarPrefix, setTopBarPrefix] = useState("");
  const [topBarSuffix, setTopBarSuffix] = useState("");
  const [beigeTickerText, setBeigeTickerText] = useState("");
  const [commissionPercent, setCommissionPercent] = useState(18);
  const [fullSettings, setFullSettings] = useState<Record<string, unknown>>({});

  // New Coupon
  const [newCode, setNewCode] = useState("");
  const [newVal, setNewVal] = useState("10");
  const [newDesc, setNewDesc] = useState("");

  // New Gallery
  const [galTitle, setGalTitle] = useState("");
  const [galSrc, setGalSrc] = useState("/images/hero-lawn-1.webp");
  const [galCat, setGalCat] = useState("Lawns");

  const load = () => {
    fetch("/api/admin/marketing")
      .then((r) => r.json())
      .then((d) => {
        if (d.coupons) setCoupons(d.coupons);
        if (d.packages) setPackages(d.packages);
        if (d.siteContent) {
          for (const row of d.siteContent) {
            try {
              const val = JSON.parse(row.valueJson);
              if (row.key === "hero") {
                setHeroTitle(val.title || "");
                setHeroSubtitle(val.subtitle || "");
                setHeroImage(val.image || "/images/hero-lawn-1.webp");
              }
              if (row.key === "settings") {
                setFullSettings(val);
                setTopBarPrefix(val.topBarPrefix || "");
                setTopBarSuffix(val.topBarSuffix || "");
                setBeigeTickerText((val.beigeTickerItems || []).join(" | "));
                setCommissionPercent(Number(val.commissionPercent || 18));
              }
            } catch {
              // ignore
            }
          }
        }
      });
  };

  useEffect(() => {
    load();
  }, []);

  const saveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/marketing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "siteContent",
        key: "hero",
        value: { title: heroTitle, subtitle: heroSubtitle, image: heroImage },
      }),
    });
    if (res.ok) showToast("Hero content updated live on public site");
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const items = beigeTickerText
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch("/api/admin/marketing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "siteContent",
        key: "settings",
        value: {
          ...fullSettings,
          topBarPrefix,
          topBarSuffix,
          beigeTickerItems: items,
          commissionPercent: Number(commissionPercent),
        },
      }),
    });
    if (res.ok) showToast("Top bar, ticker & commission % updated live");
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/marketing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "coupon",
        code: newCode,
        discountValue: Number(newVal),
        description: newDesc,
      }),
    });
    if (res.ok) {
      showToast("Coupon created");
      setNewCode("");
      setNewDesc("");
      load();
    }
  };

  const toggleCoupon = async (c: CouponItem) => {
    await fetch("/api/admin/marketing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "coupon", id: c.id, active: !c.active }),
    });
    load();
  };

  const togglePackage = async (p: PackageItem) => {
    await fetch("/api/admin/marketing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "package", id: p.id, active: !p.active }),
    });
    showToast(`Package ${p.title} updated`);
    load();
  };

  const addGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/marketing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "gallery", title: galTitle, src: galSrc, category: galCat }),
    });
    if (res.ok) {
      showToast("Added photo to /gallery");
      setGalTitle("");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900">
          Content, Tickers, Packages &amp; Offers
        </h1>
        <p className="text-xs text-charcoal/70">
          Changes saved here revalidate and appear on the public website within seconds.
        </p>
      </div>

      {/* Hero & Ticker Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={saveHero} className="bg-white p-6 rounded-2xl border border-forest-900/10 space-y-3">
          <h2 className="font-serif text-xl font-semibold text-forest-900">Hero Content</h2>
          <input
            required
            value={heroTitle}
            onChange={(e) => setHeroTitle(e.target.value)}
            placeholder="Hero Headline"
            className="w-full px-3.5 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
          <textarea
            rows={3}
            value={heroSubtitle}
            onChange={(e) => setHeroSubtitle(e.target.value)}
            placeholder="Hero Subtitle"
            className="w-full px-3.5 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
          <input
            value={heroImage}
            onChange={(e) => setHeroImage(e.target.value)}
            placeholder="Hero Image Path (e.g. /images/hero-lawn-1.webp)"
            className="w-full px-3.5 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" /> Save Hero
          </button>
        </form>

        <form onSubmit={saveSettings} className="bg-white p-6 rounded-2xl border border-forest-900/10 space-y-3">
          <h2 className="font-serif text-xl font-semibold text-forest-900">
            Top Bar, Beige Ticker &amp; OTA Commission %
          </h2>
          <input
            value={topBarPrefix}
            onChange={(e) => setTopBarPrefix(e.target.value)}
            placeholder="Top Maroon Bar Prefix"
            className="w-full px-3.5 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
          <input
            value={topBarSuffix}
            onChange={(e) => setTopBarSuffix(e.target.value)}
            placeholder="Top Maroon Bar Suffix"
            className="w-full px-3.5 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
          <textarea
            rows={2}
            value={beigeTickerText}
            onChange={(e) => setBeigeTickerText(e.target.value)}
            placeholder="Beige ticker items separated by |"
            className="w-full px-3.5 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
          <div>
            <label className="text-xs font-semibold text-charcoal/70 block mb-1">
              OTA Commission % (for Direct Savings Card)
            </label>
            <input
              type="number"
              value={commissionPercent}
              onChange={(e) => setCommissionPercent(Number(e.target.value))}
              className="w-32 px-3 py-1.5 rounded-xl border border-forest-900/15 text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" /> Save Tickers &amp; Settings
          </button>
        </form>
      </div>

      {/* Packages + Coupons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-forest-900/10 space-y-3">
          <h2 className="font-serif text-xl font-semibold text-forest-900">Stay Packages (/packages)</h2>
          {packages.map((p) => (
            <div key={p.id} className="p-3 rounded-xl bg-cream-100 flex items-center justify-between text-sm">
              <div>
                <p className="font-semibold text-forest-900">{p.title}</p>
                <p className="text-xs text-charcoal/70">{p.priceLabel}</p>
              </div>
              <button
                onClick={() => togglePackage(p)}
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  p.active ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-600"
                }`}
              >
                {p.active ? "Active" : "Hidden"}
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white p-6 rounded-2xl border border-forest-900/10 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-forest-900">Promo Codes</h2>
          <div className="space-y-2">
            {coupons.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-cream-100 flex items-center justify-between text-sm">
                <div>
                  <p className="font-bold text-forest-900">{c.code}</p>
                  <p className="text-xs text-charcoal/70">{c.description}</p>
                </div>
                <button
                  onClick={() => toggleCoupon(c)}
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    c.active ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {c.active ? "Active" : "Paused"}
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={createCoupon} className="pt-3 border-t border-forest-900/10 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="CODE"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                className="px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
              />
              <input
                type="number"
                required
                placeholder="% Off"
                value={newVal}
                onChange={(e) => setNewVal(e.target.value)}
                className="px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
              />
            </div>
            <input
              required
              placeholder="Offer description"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Add Coupon
            </button>
          </form>
        </div>
      </div>

      {/* Gallery Photo Adder */}
      <form onSubmit={addGallery} className="bg-white p-6 rounded-2xl border border-forest-900/10 space-y-3 max-w-2xl">
        <h2 className="font-serif text-xl font-semibold text-forest-900">Add Photo to Gallery</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            required
            placeholder="Photo Title"
            value={galTitle}
            onChange={(e) => setGalTitle(e.target.value)}
            className="px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
          <input
            required
            placeholder="Image Path (/images/...)"
            value={galSrc}
            onChange={(e) => setGalSrc(e.target.value)}
            className="px-3 py-2 rounded-xl border border-forest-900/15 text-sm"
          />
          <select
            value={galCat}
            onChange={(e) => setGalCat(e.target.value)}
            className="px-3 py-2 rounded-xl border border-forest-900/15 text-sm bg-white"
          >
            {["Lawns", "Rooms", "Food", "Events", "Activities"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" /> Add to Gallery
        </button>
      </form>
    </div>
  );
}
