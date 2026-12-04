"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MoveHorizontal,
  ArrowRight,
  Heart,
  Users,
  Briefcase,
  Utensils,
  X,
  CheckCircle2,
} from "lucide-react";
import type { EventsContent } from "@/lib/site-content";
import { useApp } from "./Providers";

export function LawnCompare({ events }: { events: EventsContent }) {
  const { showToast } = useApp();
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);
  const [reduced, setReduced] = useState(false);

  const [pos, setPos] = useState(50);
  const [interacted, setInteracted] = useState(false);
  const [teaserDone, setTeaserDone] = useState(false);
  const [hintShown, setHintShown] = useState(false);

  const draggingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const pendingPctRef = useRef<number | null>(null);

  // Event Quote Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [evType, setEvType] = useState<"WEDDING" | "EVENT">("WEDDING");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) {
      setEntered(true);
      setTeaserDone(true);
    }
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight + 120) {
      setEntered(true);
      setInView(true);
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setEntered(true);
      },
      { threshold: 0.02, rootMargin: "80px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // One-time teaser animation after 900ms clip-path reveal
  useEffect(() => {
    if (!entered || reduced || interacted || teaserDone) return;

    let rafId = 0;
    let startTimer = 0;

    startTimer = window.setTimeout(() => {
      const start = performance.now();
      const totalMs = 3000;

      const easeInOut = (t: number) =>
        t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      const step = (now: number) => {
        if (interacted || document.hidden) return;
        const elapsed = now - start;
        const p = Math.min(1, elapsed / totalMs);

        let nextPos = 50;
        if (p < 0.33) {
          // 50 -> 78
          nextPos = 50 + 28 * easeInOut(p / 0.33);
        } else if (p < 0.67) {
          // 78 -> 22
          nextPos = 78 - 56 * easeInOut((p - 0.33) / 0.34);
        } else {
          // 22 -> 50
          nextPos = 22 + 28 * easeInOut((p - 0.67) / 0.33);
        }

        setPos(nextPos);
        if (p < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setPos(50);
          setTeaserDone(true);
        }
      };

      rafId = requestAnimationFrame(step);
    }, 950);

    return () => {
      window.clearTimeout(startTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [entered, reduced, interacted, teaserDone]);

  const stopTeaserAndMarkInteracted = () => {
    if (!interacted) setInteracted(true);
  };

  const schedulePosUpdate = (clientX: number) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const pct = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    pendingPctRef.current = pct;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(() => {
        if (pendingPctRef.current !== null) {
          setPos(pendingPctRef.current);
        }
        rafRef.current = null;
      });
    }
  };

  const triggerAraviHintOnce = () => {
    if (hintShown) return;
    setHintShown(true);
    window.dispatchEvent(new CustomEvent("aravi:event-hint"));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    stopTeaserAndMarkInteracted();
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    schedulePosUpdate(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    schedulePosUpdate(e.clientX);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    triggerAraviHintOnce();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stopTeaserAndMarkInteracted();
      setPos((p) => Math.max(4, p - 5));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stopTeaserAndMarkInteracted();
      setPos((p) => Math.min(96, p + 5));
    } else if (e.key === "Home") {
      e.preventDefault();
      stopTeaserAndMarkInteracted();
      setPos(4);
    } else if (e.key === "End") {
      e.preventDefault();
      stopTeaserAndMarkInteracted();
      setPos(96);
    }
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: evType,
          source: "WEBSITE",
          name,
          phone,
          eventDate,
          guestCount: guestCount ? Number(guestCount) : undefined,
          message: message || "1.2 acre lawn event enquiry",
        }),
      });
      if (res.ok) {
        setSent(true);
        showToast("Event enquiry saved. Our team will contact you shortly.");
      } else {
        showToast("Please check your details and try again.", "error");
      }
    } finally {
      setSending(false);
    }
  };

  const chips = [
    { label: "Weddings", icon: Heart },
    { label: "Family functions", icon: Users },
    { label: "Corporate meetings", icon: Briefcase },
    { label: "Rajasthani catering", icon: Utensils },
  ];

  return (
    <section ref={sectionRef} className="py-16 bg-cream-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Text Block (staggered fade-up after image reveal) */}
        <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
          <h2
            style={{ transitionDelay: entered ? "150ms" : "0ms" }}
            className={`font-serif text-3xl sm:text-4xl font-semibold text-charcoal [text-wrap:balance] transition-all duration-500 ${
              entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            {events.heading}
          </h2>

          <p
            style={{ transitionDelay: entered ? "210ms" : "0ms" }}
            className={`text-sm sm:text-base text-charcoal/85 leading-relaxed transition-all duration-500 ${
              entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            {events.description}
            {events.capacity ? ` Capacity: ${events.capacity}.` : ""}
          </p>

          <div
            style={{ transitionDelay: entered ? "270ms" : "0ms" }}
            className={`flex flex-wrap gap-2 transition-all duration-500 ${
              entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            {chips.map((c) => (
              <span
                key={c.label}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-cream-300 text-xs font-medium text-charcoal"
              >
                <c.icon className="w-3.5 h-3.5 text-maroon-700" />
                {c.label}
              </span>
            ))}
          </div>

          <div
            style={{ transitionDelay: entered ? "330ms" : "0ms" }}
            className={`flex flex-wrap gap-3 pt-1 transition-all duration-500 ${
              entered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-maroon-700 text-white text-sm font-semibold hover:bg-maroon-800 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
            >
              Request event quote
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <Link
              href="/packages"
              className="inline-flex items-center px-5 py-2.5 rounded-md border border-maroon-700 text-maroon-700 text-sm font-semibold hover:bg-maroon-50 hover:-translate-y-0.5 transition-all duration-200"
            >
              View stay packages
            </Link>
          </div>
        </div>

        {/* Right Interactive Compare Card */}
        <div className="lg:col-span-6 order-1 lg:order-2">
          <div
            ref={cardRef}
            role="slider"
            tabIndex={0}
            aria-label="Compare lawn by day and in the evening"
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={Math.round(pos)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
            style={
              {
                "--pos": `${pos}%`,
                touchAction: "pan-y",
                clipPath: entered ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
              } as React.CSSProperties
            }
            className="relative aspect-[1/1.1] sm:aspect-[4/3] rounded-xl overflow-hidden border border-cream-300 shadow-md select-none cursor-ew-resize bg-maroon-900 transition-[clip-path] duration-900 ease-out"
          >
            {/* Base Evening Bonfire Image (brightened slightly + warm breathing glow) */}
            <Image
              src="/images/campfire-night.webp"
              alt="Hotel Toppers Corner evening bonfire on the lawn"
              fill
              className="object-cover brightness-125 contrast-105"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div
              className={`absolute inset-0 pointer-events-none ${
                inView && !reduced ? "animate-evening-glow" : ""
              }`}
              style={{
                background:
                  "radial-gradient(circle at 65% 60%, rgba(224,184,103,0.22), rgba(107,20,32,0.18) 60%, transparent)",
              }}
              aria-hidden="true"
            />

            {/* Top Day Image (clipped using --pos) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: "inset(0 calc(100% - var(--pos)) 0 0)" }}
            >
              <Image
                src="/images/hero-lawn-1.webp"
                alt="Hotel Toppers Corner 1.2 acre lawn by day"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>

            {/* Bottom Labels (fade out when divider gets within 18%) */}
            <span
              className={`absolute bottom-3.5 left-3.5 z-10 px-2.5 py-1 rounded-md bg-white text-charcoal text-xs font-semibold shadow-sm transition-opacity duration-200 ${
                pos < 18 ? "opacity-0" : "opacity-100"
              }`}
            >
              Lawn by day
            </span>
            <span
              className={`absolute bottom-3.5 right-3.5 z-10 px-2.5 py-1 rounded-md bg-maroon-800 text-gold-400 text-xs font-semibold shadow-sm transition-opacity duration-200 ${
                pos > 82 ? "opacity-0" : "opacity-100"
              }`}
            >
              Evening bonfire
            </span>

            {/* 2px Gold Divider + Handle using transform translateX */}
            <div
              className="absolute inset-y-0 left-0 w-full pointer-events-none z-20"
              style={{ transform: `translateX(${pos}%)` }}
            >
              <div className="relative h-full w-[2px] -ml-[1px] bg-gold-500">
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center">
                  <div className="relative w-10 h-10 rounded-full bg-white text-maroon-700 border-2 border-maroon-700 shadow-md flex items-center justify-center">
                    {!interacted && entered && !reduced && (
                      <span
                        className="animate-handle-pulse-twice absolute inset-0 rounded-full border-2 border-maroon-700"
                        aria-hidden="true"
                      />
                    )}
                    <MoveHorizontal className="w-4 h-4" />
                  </div>
                  <span
                    className={`mt-1.5 px-2 py-0.5 rounded bg-black/70 text-white text-[12px] font-medium whitespace-nowrap transition-opacity duration-300 ${
                      interacted ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    Drag
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Event Quote Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 border border-cream-300 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-charcoal">
                Request Event Quote
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded hover:bg-cream-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {sent ? (
              <div className="p-5 rounded-lg bg-cream-100 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
                <p className="font-semibold text-charcoal text-sm">
                  Enquiry saved. Our events team will reach out shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="space-y-3">
                <div className="flex gap-2">
                  {(["WEDDING", "EVENT"] as const).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setEvType(t)}
                      className={`flex-1 py-2 rounded-md text-xs font-semibold border ${
                        evType === t
                          ? "bg-maroon-700 text-white border-maroon-700"
                          : "bg-cream-100 text-charcoal border-cream-300"
                      }`}
                    >
                      {t === "WEDDING" ? "Wedding / Family" : "Corporate / Retreat"}
                    </button>
                  ))}
                </div>
                <input
                  required
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-cream-300 text-sm"
                />
                <input
                  required
                  placeholder="Phone / WhatsApp"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-cream-300 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="px-3 py-2 rounded-md border border-cream-300 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Estimated guests"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="px-3 py-2 rounded-md border border-cream-300 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Event notes (dates, catering, rooms needed)"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-cream-300 text-sm"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-2.5 rounded-md bg-maroon-700 text-white font-semibold text-sm hover:bg-maroon-800"
                >
                  {sending ? "Sending..." : "Submit Enquiry"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
