"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Phone, Mail, MapPin, Clock, CheckCircle2 } from "lucide-react";
import { HOTEL_INFO, POLICIES, REAL_FAQS } from "@/lib/hotel-data";
import { useApp } from "@/components/Providers";

const MountAbuMap = dynamic(
  () => import("@/components/MountAbuMap").then((m) => m.MountAbuMap),
  { ssr: false, loading: () => <div className="h-[380px] rounded-lg bg-cream-200 animate-pulse" /> }
);

export default function ContactPage() {
  const { showToast } = useApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "CONTACT", name, phone, email, message }),
    });
    if (res.ok) {
      setSent(true);
      showToast("Enquiry sent! Our front desk will reach out shortly.");
    } else {
      showToast("Failed to send message", "error");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gold-600">
          Direct Front Desk
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900 mt-2">
          Contact, Location &amp; Policies
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white p-6 rounded-2xl border border-forest-900/10 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-forest-900">Reach Us Directly</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-forest-900">{HOTEL_INFO.address}</p>
                  <p className="text-xs text-charcoal/70">
                    2.0 km from Central Bus Stand • 2.6 km from Nakki Lake
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-gold-600 shrink-0" />
                <div className="flex flex-wrap gap-3">
                  <a href="tel:+919928400300" className="font-semibold text-forest-800 hover:underline">
                    +91 9928400300
                  </a>
                  <a href="tel:+917300304473" className="font-semibold text-forest-800 hover:underline">
                    +91 7300304473
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gold-600 shrink-0" />
                <a href="mailto:info@hoteltopperscorner.com" className="font-semibold text-forest-800 hover:underline">
                  {HOTEL_INFO.email}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gold-600 shrink-0" />
                <span>Check-in: 12:00 PM • Check-out: 10:00 AM</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-forest-900/10">
            <h2 className="font-serif text-xl font-semibold text-forest-900 mb-4">
              Send an Enquiry
            </h2>
            {sent ? (
              <div className="p-5 rounded-xl bg-forest-50 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
                <p className="font-semibold text-forest-900">Message Received!</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  required
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                />
                <input
                  required
                  placeholder="Phone / WhatsApp"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                />
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="How can we help with your stay?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-forest-800 text-cream-50 font-semibold text-sm hover:bg-forest-700 transition"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-8">
          <MountAbuMap />

          <div>
            <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-4">
              Hotel Policies &amp; Guidelines
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {POLICIES.map((p) => (
                <div key={p.title} className="bg-white p-5 rounded-2xl border border-forest-900/10">
                  <p className="font-semibold text-forest-900 text-sm">{p.title}</p>
                  <p className="text-xs text-charcoal/75 mt-1.5 leading-relaxed">{p.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-4">
              Quick FAQs
            </h2>
            <div className="space-y-3">
              {REAL_FAQS.map((f) => (
                <div key={f.q} className="bg-white p-4 rounded-xl border border-forest-900/10">
                  <p className="font-semibold text-sm text-forest-900">{f.q}</p>
                  <p className="text-xs text-charcoal/75 mt-1">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
