"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail, Clock, PawPrint, MessageCircle } from "lucide-react";
import type { SiteSettings } from "@/lib/site-content";

export function Footer({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const tel1 = settings.phone1.replace(/[^0-9+]/g, "");
  const tel2 = settings.phone2.replace(/[^0-9+]/g, "");

  return (
    <footer className="bg-maroon-900 text-cream-200 border-t border-gold-500/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <Image
            src="/images/logo.webp"
            alt={settings.hotelName}
            width={132}
            height={60}
            className="h-11 w-auto object-contain brightness-0 invert mb-3"
          />
          <p className="text-sm text-cream-200 leading-relaxed">
            Garden hotel opposite St. Mary&apos;s School in Mount Abu, with a 1.2 acre lawn,
            air-conditioned rooms and Rajasthani food at Nimantran.
          </p>
          <div className="mt-4 flex items-start gap-2 text-sm text-cream-200">
            <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-1" />
            <span>{settings.address}</span>
          </div>
        </div>

        <div>
          <h3 className="font-serif text-lg text-white font-semibold mb-4">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/rooms" className="hover:text-gold-400 transition-colors">Rooms and stays</Link></li>
            <li><Link href="/packages" className="hover:text-gold-400 transition-colors">Stay packages</Link></li>
            <li><Link href="/dining" className="hover:text-gold-400 transition-colors">Dining at Nimantran</Link></li>
            <li><Link href="/experiences" className="hover:text-gold-400 transition-colors">Things to do</Link></li>
            <li><Link href="/weddings" className="hover:text-gold-400 transition-colors">Weddings and events</Link></li>
            <li><Link href="/gallery" className="hover:text-gold-400 transition-colors">Gallery</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg text-white font-semibold mb-4">Guest information</h3>
          <ul className="space-y-2.5 text-sm">
            <li className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gold-400 shrink-0" />
              <span>Check-in: {settings.checkInTime} · Check-out: {settings.checkOutTime}</span>
            </li>
            <li className="flex items-center gap-2">
              <PawPrint className="w-4 h-4 text-gold-400 shrink-0" />
              <span>Pet-friendly (₹{settings.petFeePerDay} per day)</span>
            </li>
            <li><Link href="/contact" className="hover:text-gold-400 transition-colors">Policies and FAQ</Link></li>
            <li><Link href="/pre-checkin" className="hover:text-gold-400 transition-colors">Digital pre-check-in</Link></li>
            <li><Link href="/qr" className="hover:text-gold-400 transition-colors">In-room QR &amp; Wi-Fi info</Link></li>
            <li><Link href="/pitch" className="text-cream-300/70 hover:text-gold-400 text-xs transition-colors">Demo</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg text-white font-semibold mb-4">Direct reservations</h3>
          <div className="space-y-2.5 text-sm">
            <a href={`tel:${tel1}`} className="flex items-center gap-2 hover:text-gold-400 transition-colors">
              <Phone className="w-4 h-4 text-gold-400 shrink-0" /> {settings.phone1}
            </a>
            <a href={`tel:${tel2}`} className="flex items-center gap-2 hover:text-gold-400 transition-colors">
              <Phone className="w-4 h-4 text-gold-400 shrink-0" /> {settings.phone2}
            </a>
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-gold-400 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-gold-400 shrink-0" /> WhatsApp Front Desk
            </a>
            <a href={`mailto:${settings.email}`} className="flex items-center gap-2 hover:text-gold-400 transition-colors">
              <Mail className="w-4 h-4 text-gold-400 shrink-0" /> {settings.email}
            </a>
          </div>
          <div className="mt-5 p-3 rounded-md bg-maroon-800 border border-gold-500/30 text-xs text-cream-200">
            2.0 km from Central Bus Stand · 2.6 km from Nakki Lake
          </div>
        </div>
      </div>

      {/* Single-line gold Playfair wordmark scaled to fit container cleanly */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <svg
          viewBox="0 0 1200 100"
          className="w-full h-auto block select-none"
          role="img"
          aria-label="Hotel Toppers Corner"
        >
          <text
            x="600"
            y="82"
            textAnchor="middle"
            fill="#E0B867"
            className="font-serif font-semibold uppercase"
            style={{ fontSize: "82px", letterSpacing: "0.04em" }}
          >
            HOTEL TOPPERS CORNER
          </text>
        </svg>
      </div>

      <div className="border-t border-gold-500/40 py-4 px-4 text-center text-xs text-cream-300">
        © {new Date().getFullYear()} Hotel Toppers Corner, Mount Abu. All rights reserved.
      </div>
    </footer>
  );
}
