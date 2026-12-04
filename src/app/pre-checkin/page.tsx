"use client";

import React, { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/Providers";

export default function PreCheckInPage() {
  const { showToast } = useApp();
  const [bookingCode, setBookingCode] = useState("");
  const [phone, setPhone] = useState("");
  const [idProofType, setIdProofType] = useState("Aadhaar Card");
  const [idProofNumber, setIdProofNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ guestName: string; roomName: string; bookingCode: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/pre-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingCode, phone, idProofType, idProofNumber }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
        showToast("Digital pre-check-in completed");
      } else {
        showToast(data.error || "Could not find booking", "error");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white rounded-lg p-6 sm:p-8 border border-cream-300 shadow-sm space-y-5">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-charcoal">
            Digital Pre-Check-In
          </h1>
          <p className="text-sm text-muted mt-1">
            Submit your government ID details before arrival for faster front-desk check-in at
            12:00 PM.
          </p>
        </div>

        <div className="p-3 rounded-md bg-cream-100 border border-cream-300 text-xs text-charcoal flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-maroon-700 shrink-0" />
          <span>Your ID details are stored securely and visible only to Owner and Front Desk staff.</span>
        </div>

        {result ? (
          <div className="p-6 rounded-md bg-cream-100 border border-cream-300 text-center space-y-2">
            <CheckCircle2 className="w-9 h-9 text-emerald-700 mx-auto" />
            <h2 className="font-serif text-xl font-semibold text-charcoal">
              Pre-Check-In Complete
            </h2>
            <p className="text-sm text-charcoal/85">
              Thank you, <strong>{result.guestName}</strong>. Your {result.roomName} ({result.bookingCode}) is marked ready for express arrival.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-charcoal block mb-1">
                Booking Reference Code *
              </label>
              <input
                required
                placeholder="e.g. HTC-202601"
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-cream-300 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-charcoal block mb-1">
                Registered Phone Number *
              </label>
              <input
                required
                placeholder="+91 98..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md border border-cream-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-charcoal block mb-1">
                  ID Proof Type *
                </label>
                <select
                  value={idProofType}
                  onChange={(e) => setIdProofType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-cream-300 text-sm bg-white"
                >
                  <option value="Aadhaar Card">Aadhaar Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Driving License">Driving License</option>
                  <option value="Voter ID">Voter ID</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-charcoal block mb-1">
                  ID Number *
                </label>
                <input
                  required
                  placeholder="Last 4 digits or full ID"
                  value={idProofNumber}
                  onChange={(e) => setIdProofNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-cream-300 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-md bg-maroon-700 text-white font-semibold text-sm hover:bg-maroon-800 transition-colors"
            >
              {submitting ? "Saving..." : "Submit Pre-Check-In"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
