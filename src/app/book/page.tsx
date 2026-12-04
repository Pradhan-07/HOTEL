"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  Check,
  CreditCard,
  Download,
  MessageCircle,
  PawPrint,
  ShieldCheck,
  Sparkles,
  Tag,
  CheckCircle2,
} from "lucide-react";
import { ADD_ONS, HOTEL_INFO } from "@/lib/hotel-data";
import { calculateStayQuote, formatINR } from "@/lib/pricing";
import { downloadBookingInvoicePdf, InvoiceBooking } from "@/lib/invoice-pdf";
import { useApp } from "@/components/Providers";

interface RoomAvail {
  id: string;
  slug: string;
  name: string;
  maxGuests: number;
  basePrice: number;
  weekendPrice: number;
  peakPrice: number;
  taxPercent: number;
  petFriendly: boolean;
  breakfastIncluded: boolean;
  dinnerIncluded: boolean;
  availableUnits: number;
  images: string[];
}

function BookFlowContent() {
  const sp = useSearchParams();
  const { showToast } = useApp();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [checkIn, setCheckIn] = useState(sp.get("checkIn") || tomorrow.toISOString().slice(0, 10));
  const [checkOut, setCheckOut] = useState(sp.get("checkOut") || dayAfter.toISOString().slice(0, 10));
  const [rooms, setRooms] = useState<RoomAvail[]>([]);
  const [selectedSlug, setSelectedSlug] = useState(sp.get("room") || "");
  const [loadingRooms, setLoadingRooms] = useState(true);

  // Step 2: Guest details
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestCity, setGuestCity] = useState("");
  const [adults, setAdults] = useState(Number(sp.get("guests") || "2"));
  const [children, setChildren] = useState(0);
  const [pets, setPets] = useState(0);
  const [extraBeds, setExtraBeds] = useState(0);
  const [specialRequests, setSpecialRequests] = useState("");

  // Step 3: Add-ons & Coupon
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [couponInput, setCouponInput] = useState("DIRECT10");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountType: string;
    discountValue: number;
    description: string;
  } | null>({
    code: "DIRECT10",
    discountType: "PERCENT",
    discountValue: 10,
    description: "10% instant direct booking savings",
  });

  // Step 4: Payment
  const [razorpayOpen, setRazorpayOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<InvoiceBooking | null>(null);

  useEffect(() => {
    setLoadingRooms(true);
    fetch(`/api/rooms/availability?checkIn=${checkIn}&checkOut=${checkOut}&guests=${adults}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.rooms) {
          setRooms(d.rooms);
          if (!selectedSlug) {
            const firstAvail = d.rooms.find((r: RoomAvail) => r.availableUnits > 0);
            if (firstAvail) setSelectedSlug(firstAvail.slug);
          }
        }
      })
      .finally(() => setLoadingRooms(false));
  }, [checkIn, checkOut, adults, selectedSlug]);

  const selectedRoom = rooms.find((r) => r.slug === selectedSlug) || rooms[0];

  const addOnsTotal = ADD_ONS.filter((a) => selectedAddOnIds.includes(a.id)).reduce(
    (s, a) => s + a.price,
    0
  );

  const quote = selectedRoom
    ? calculateStayQuote({
        room: selectedRoom,
        checkIn: new Date(checkIn + "T12:00:00"),
        checkOut: new Date(checkOut + "T10:00:00"),
        pets,
        extraBeds,
        addOnsTotal,
        coupon: appliedCoupon,
      })
    : null;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput, nights: quote?.nights || 1 }),
    });
    const data = await res.json();
    if (res.ok && data.coupon) {
      setAppliedCoupon(data.coupon);
      showToast(`Coupon ${data.coupon.code} applied!`);
    } else {
      setAppliedCoupon(null);
      showToast(data.error || "Invalid coupon", "error");
    }
  };

  const submitBooking = async (paymentMethod: "RAZORPAY_TEST" | "PAY_AT_HOTEL") => {
    if (!selectedRoom) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomTypeId: selectedRoom.id,
          checkIn,
          checkOut,
          adults,
          children,
          pets,
          extraBeds,
          addOnIds: selectedAddOnIds,
          couponCode: appliedCoupon?.code || null,
          guestName,
          guestPhone,
          guestEmail,
          guestCity,
          specialRequests,
          paymentMethod,
          source: "WEBSITE",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Booking failed", "error");
        return;
      }
      setConfirmedBooking(data.booking);
      setRazorpayOpen(false);
      setStep(5);
      showToast(
        `Booking ${data.booking.bookingCode} confirmed! Confirmation email sent to ${
          guestEmail || guestPhone
        }.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 5 && confirmedBooking) {
    const waText = encodeURIComponent(
      `Namaste Hotel Toppers Corner! My direct booking is confirmed.\nBooking ID: ${confirmedBooking.bookingCode}\nSuite: ${confirmedBooking.roomType.name}\nCheck-in: ${checkIn} | Check-out: ${checkOut}\nTotal: ₹${confirmedBooking.totalAmount}`
    );

    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-forest-900/10 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Direct Reservation Confirmed
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-900 mt-1">
              See You in Mount Abu, {confirmedBooking.guest.name}!
            </h1>
            <p className="mt-2 text-sm text-charcoal/75">
              Booking Reference:{" "}
              <strong className="text-forest-900 text-base">{confirmedBooking.bookingCode}</strong>
            </p>
          </div>

          <div className="bg-cream-100 rounded-2xl p-6 text-left grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border border-forest-900/10">
            <div>
              <p className="text-xs text-charcoal/60">Suite</p>
              <p className="font-semibold text-forest-900">
                {confirmedBooking.roomType.name}
                {confirmedBooking.roomUnit ? ` (${confirmedBooking.roomUnit.unitNumber})` : ""}
              </p>
            </div>
            <div>
              <p className="text-xs text-charcoal/60">Dates</p>
              <p className="font-semibold text-forest-900">
                {checkIn} → {checkOut} ({confirmedBooking.nights} nights)
              </p>
            </div>
            <div>
              <p className="text-xs text-charcoal/60">Payment</p>
              <p className="font-semibold text-forest-900">
                {confirmedBooking.paymentMethod === "RAZORPAY_TEST"
                  ? "Paid (Razorpay Test Mode)"
                  : "Pay at Hotel"}
              </p>
            </div>
            <div>
              <p className="text-xs text-charcoal/60">Total (incl. GST)</p>
              <p className="font-serif text-xl font-bold text-forest-900">
                {formatINR(confirmedBooking.totalAmount)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => downloadBookingInvoicePdf(confirmedBooking)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest-800 text-cream-50 font-semibold text-sm hover:bg-forest-700 transition"
            >
              <Download className="w-4 h-4 text-gold-400" />
              Download PDF Invoice
            </button>
            <a
              href={`https://wa.me/${HOTEL_INFO.whatsapp}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-500 transition"
            >
              <MessageCircle className="w-4 h-4" />
              Send on WhatsApp
            </a>
            <Link
              href="/"
              className="px-6 py-3 rounded-full border border-forest-900/20 text-sm font-semibold text-forest-900"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Stepper */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest-900">
          Direct Reservation
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          {[
            { n: 1, label: "1. Dates & Suite" },
            { n: 2, label: "2. Guest Details" },
            { n: 3, label: "3. Add-Ons & Offers" },
            { n: 4, label: "4. Review & Pay" },
          ].map((s) => (
            <button
              key={s.n}
              type="button"
              onClick={() => {
                if (s.n < step) setStep(s.n as 1 | 2 | 3 | 4);
              }}
              className={`px-4 py-1.5 rounded-full font-semibold transition ${
                step === s.n
                  ? "bg-forest-800 text-cream-50"
                  : step > s.n
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-white text-charcoal/60 border border-forest-900/10"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Step Card */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 sm:p-8 border border-forest-900/10 shadow-sm">
          {step === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase text-forest-800 flex items-center gap-1 mb-1">
                    <Calendar className="w-3.5 h-3.5 text-gold-600" /> Check-In (12 PM)
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-forest-800 flex items-center gap-1 mb-1">
                    <Calendar className="w-3.5 h-3.5 text-gold-600" /> Check-Out (10 AM)
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-forest-800 block mb-1">
                    Adults
                  </label>
                  <select
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-forest-900/15 text-sm bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} Adult{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <p className="font-serif text-lg font-semibold text-forest-900">
                  Select Your Handcrafted Suite
                </p>
                {loadingRooms ? (
                  <div className="h-32 rounded-xl bg-cream-200 animate-pulse" />
                ) : (
                  rooms.map((r) => {
                    const isSelected = selectedRoom?.id === r.id;
                    const soldOut = r.availableUnits === 0;
                    return (
                      <div
                        key={r.id}
                        onClick={() => !soldOut && setSelectedSlug(r.slug)}
                        className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          soldOut
                            ? "opacity-50 cursor-not-allowed bg-gray-50"
                            : isSelected
                            ? "border-forest-800 bg-forest-50/70 ring-2 ring-forest-800/20 cursor-pointer"
                            : "border-forest-900/10 hover:border-gold-500 cursor-pointer"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="relative w-20 h-16 rounded-xl overflow-hidden shrink-0">
                            <Image
                              src={r.images[0] || "/images/deluxe-room.webp"}
                              alt={r.name}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          </div>
                          <div>
                            <h3 className="font-serif font-semibold text-forest-900">{r.name}</h3>
                            <p className="text-xs text-charcoal/70">
                              Max {r.maxGuests} guests •{" "}
                              {r.dinnerIncluded ? "Breakfast + Dinner" : "Breakfast Incl."} •{" "}
                              {soldOut ? "Sold Out" : `${r.availableUnits} left`}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-serif text-xl font-bold text-forest-900">
                            {formatINR(r.basePrice)}
                          </p>
                          <p className="text-[11px] text-charcoal/60">base / night</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!selectedRoom || selectedRoom.availableUnits === 0}
                  onClick={() => setStep(2)}
                  className="px-7 py-3 rounded-xl bg-forest-800 text-cream-50 font-semibold text-sm hover:bg-forest-700 disabled:opacity-50"
                >
                  Continue to Guest Details →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (guestPhone || guestEmail) {
                  fetch("/api/leads/abandoned", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: guestName,
                      phone: guestPhone,
                      email: guestEmail,
                      roomName: selectedRoom?.name,
                      checkIn,
                      checkOut,
                    }),
                  }).catch(() => {});
                }
                setStep(3);
              }}
              className="space-y-5"
            >
              <h2 className="font-serif text-2xl font-semibold text-forest-900">Guest Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-forest-900 block mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Rajesh Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-forest-900 block mb-1">
                    WhatsApp / Mobile *
                  </label>
                  <input
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+91 98250..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-forest-900 block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-forest-900 block mb-1">City</label>
                  <input
                    value={guestCity}
                    onChange={(e) => setGuestCity(e.target.value)}
                    placeholder="e.g. Ahmedabad / Mumbai"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-forest-900 block mb-1">
                    Children
                  </label>
                  <select
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-forest-900/15 text-sm bg-white"
                  >
                    {[0, 1, 2, 3].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-forest-900 flex items-center gap-1 mb-1">
                    <PawPrint className="w-3.5 h-3.5 text-gold-600" /> Pets (₹800/day)
                  </label>
                  <select
                    disabled={!selectedRoom?.petFriendly}
                    value={pets}
                    onChange={(e) => setPets(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-forest-900/15 text-sm bg-white disabled:opacity-50"
                  >
                    <option value={0}>No Pets</option>
                    <option value={1}>1 Pet</option>
                    <option value={2}>2 Pets</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-forest-900 block mb-1">
                    Extra Bed (₹750/night)
                  </label>
                  <select
                    value={extraBeds}
                    onChange={(e) => setExtraBeds(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-forest-900/15 text-sm bg-white"
                  >
                    <option value={0}>0</option>
                    <option value={1}>1 Extra Bed</option>
                    <option value={2}>2 Extra Beds</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-forest-900 block mb-1">
                  Special Requests
                </label>
                <textarea
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Early check-in request, ground floor preference, anniversary setup..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                />
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-xl border border-forest-900/20 text-sm font-semibold"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="px-7 py-3 rounded-xl bg-forest-800 text-cream-50 font-semibold text-sm hover:bg-forest-700"
                >
                  Continue to Add-Ons →
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl font-semibold text-forest-900">
                Enhance Your Mount Abu Stay
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ADD_ONS.map((addon) => {
                  const active = selectedAddOnIds.includes(addon.id);
                  return (
                    <div
                      key={addon.id}
                      onClick={() =>
                        setSelectedAddOnIds((prev) =>
                          prev.includes(addon.id)
                            ? prev.filter((id) => id !== addon.id)
                            : [...prev, addon.id]
                        )
                      }
                      className={`p-4 rounded-2xl border cursor-pointer transition ${
                        active
                          ? "border-forest-800 bg-forest-50"
                          : "border-forest-900/10 hover:border-gold-500"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm text-forest-900">{addon.name}</p>
                        <span className="font-bold text-sm text-gold-600 shrink-0">
                          +{formatINR(addon.price)}
                        </span>
                      </div>
                      <p className="text-xs text-charcoal/70 mt-1.5">{addon.description}</p>
                    </div>
                  );
                })}
              </div>

              {/* Coupon */}
              <div className="p-4 rounded-2xl bg-cream-100 border border-forest-900/10">
                <label className="text-xs font-bold uppercase text-forest-900 flex items-center gap-1.5 mb-2">
                  <Tag className="w-3.5 h-3.5 text-gold-600" /> Demo offer / Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Try DIRECT10 or WINTERABU15"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-forest-900/15 text-sm bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-5 py-2 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold"
                  >
                    Apply
                  </button>
                </div>
                {appliedCoupon && (
                  <p className="text-xs text-emerald-700 font-semibold mt-2 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> {appliedCoupon.code} applied:{" "}
                    {appliedCoupon.description}
                  </p>
                )}
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl border border-forest-900/20 text-sm font-semibold"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-7 py-3 rounded-xl bg-forest-800 text-cream-50 font-semibold text-sm hover:bg-forest-700"
                >
                  Review &amp; Pay →
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <h2 className="font-serif text-2xl font-semibold text-forest-900">
                Choose Payment Option
              </h2>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                Direct Booking Guarantee: Best tariff + zero OTA commission + free cancellation up to
                72 hours before check-in.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setRazorpayOpen(true)}
                  className="p-6 rounded-2xl border-2 border-forest-800 bg-forest-900 text-cream-50 text-left hover:bg-forest-800 transition shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <CreditCard className="w-6 h-6 text-gold-400" />
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gold-500 text-forest-900">
                      Test Mode
                    </span>
                  </div>
                  <p className="font-serif text-lg font-semibold mt-3">Pay Now via Razorpay</p>
                  <p className="text-xs text-cream-300 mt-1">
                    UPI, Cards, Netbanking (Demo Test Checkout)
                  </p>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => submitBooking("PAY_AT_HOTEL")}
                  className="p-6 rounded-2xl border border-forest-900/20 bg-white text-forest-900 text-left hover:border-forest-800 transition"
                >
                  <Sparkles className="w-6 h-6 text-gold-600" />
                  <p className="font-serif text-lg font-semibold mt-3">Pay at Hotel</p>
                  <p className="text-xs text-charcoal/70 mt-1">
                    Confirm your suite now &amp; pay at front desk upon arrival.
                  </p>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-5 py-2.5 rounded-xl border border-forest-900/20 text-sm font-semibold"
              >
                ← Back
              </button>
            </div>
          )}
        </div>

        {/* Right Sticky Summary */}
        {selectedRoom && quote && (
          <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-forest-900/15 shadow-lg space-y-4 sticky top-24">
            <h3 className="font-serif text-xl font-semibold text-forest-900">Stay Summary</h3>
            <div className="text-sm space-y-2 pb-3 border-b border-forest-900/10">
              <p className="font-semibold text-forest-900">{selectedRoom.name}</p>
              <p className="text-xs text-charcoal/70">
                {checkIn} → {checkOut} ({quote.nights} night{quote.nights > 1 ? "s" : ""})
              </p>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-charcoal/75">Room Tariff ({quote.nights}n)</span>
                <span>{formatINR(quote.roomTotal)}</span>
              </div>
              {quote.petCharges > 0 && (
                <div className="flex justify-between">
                  <span className="text-charcoal/75">Pet Care ({pets} pet)</span>
                  <span>{formatINR(quote.petCharges)}</span>
                </div>
              )}
              {quote.extraBedCharges > 0 && (
                <div className="flex justify-between">
                  <span className="text-charcoal/75">Extra Bed</span>
                  <span>{formatINR(quote.extraBedCharges)}</span>
                </div>
              )}
              {quote.addOnsTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-charcoal/75">Experiences &amp; Add-Ons</span>
                  <span>{formatINR(quote.addOnsTotal)}</span>
                </div>
              )}
              {quote.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatINR(quote.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-charcoal/75">GST ({selectedRoom.taxPercent}%)</span>
                <span>{formatINR(quote.taxAmount)}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-forest-900/15 flex items-baseline justify-between">
              <span className="font-semibold text-forest-900">Total Payable</span>
              <span className="font-serif text-2xl font-bold text-forest-900">
                {formatINR(quote.totalAmount)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Razorpay Test Mode Modal */}
      {razorpayOpen && quote && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-[#0b2545] text-white p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-blue-200">
                  Razorpay Checkout (Test Mode)
                </p>
                <p className="font-semibold text-lg">Hotel Toppers Corner</p>
              </div>
              <p className="font-bold text-xl">{formatINR(quote.totalAmount)}</p>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <p className="text-charcoal/80">
                This is a simulated <strong>Razorpay Test Mode</strong> flow for the owner pitch
                demo. No real money is charged.
              </p>
              <div className="p-3 rounded-xl bg-blue-50 text-blue-900 text-xs">
                Test UPI: success@razorpay • Guest: {guestName || "Guest"}
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setRazorpayOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => submitBooking("RAZORPAY_TEST")}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-500"
                >
                  {submitting ? "Confirming..." : "Simulate Test Payment"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading booking engine...</div>}>
      <BookFlowContent />
    </Suspense>
  );
}
