"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Phone, MessageCircle, PhoneCall, Send, X } from "lucide-react";
import {
  ASSISTANT_NAME,
  ASSISTANT_TAGLINE,
  ASSISTANT_GREETING,
} from "@/lib/assistant-config";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const QUICK_CHIPS = [
  "Check availability",
  "Room prices",
  "Book a room",
  "How to reach",
  "Restaurant",
  "Weddings and events",
  "Talk to the hotel",
];

export function AraviWidget({
  phone,
  whatsapp,
}: {
  phone: string;
  whatsapp: string;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  const [open, setOpen] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [sessionId] = useState(() => `aravi-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [cbName, setCbName] = useState("");
  const [cbPhone, setCbPhone] = useState("");
  const [cbSent, setCbSent] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: ASSISTANT_GREETING,
    },
  ]);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  // One-time 6s speech tooltip after user drags LawnCompare slider
  useEffect(() => {
    const onHint = () => {
      if (typeof window === "undefined") return;
      if (sessionStorage.getItem("aravi_event_hint_shown") === "1") return;
      sessionStorage.setItem("aravi_event_hint_shown", "1");
      setTooltipVisible(true);
      const t = window.setTimeout(() => setTooltipVisible(false), 6000);
      return () => window.clearTimeout(t);
    };
    window.addEventListener("aravi:event-hint", onHint);
    return () => window.removeEventListener("aravi:event-hint", onHint);
  }, []);

  // Keyboard Escape + Tab Trap while panel is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (isAdmin) return null;

  const sendMessage = async (e?: React.FormEvent, quickPrompt?: string) => {
    e?.preventDefault();
    const text = (quickPrompt ?? input).trim();
    if (!text || loading) return;

    if (text === "Talk to the hotel") {
      setCallbackOpen(true);
      return;
    }

    const nextHistory = [...messages, { role: "user" as const, text }];
    setMessages(nextHistory);
    if (!quickPrompt) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: text,
          history: messages,
        }),
      });

      if (!res.body) throw new Error("No stream");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";

      setMessages((prev) => [...prev, { role: "assistant", text: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: "assistant", text: acc };
          return copy;
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Please call our front desk at ${phone} for immediate assistance.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const submitCallback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cbName || !cbPhone) return;
    await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "CALLBACK",
        source: "ARAVI",
        name: cbName,
        phone: cbPhone,
        message: `Callback requested via ${ASSISTANT_NAME} assistant`,
      }),
    });
    setCbSent(true);
    setTimeout(() => {
      setCallbackOpen(false);
      setCbSent(false);
      setCbName("");
      setCbPhone("");
    }, 1800);
  };

  const waText = encodeURIComponent(
    `Hello Hotel Toppers Corner${cbName ? `, I am ${cbName}` : ""}. I was chatting with ${ASSISTANT_NAME} and would like assistance with a booking.`
  );

  return (
    <>
      {/* One-time speech tooltip after dragging LawnCompare */}
      {!open && tooltipVisible && (
        <div className="fixed bottom-24 right-5 z-40 max-w-[230px] bg-white text-charcoal text-xs font-medium px-3.5 py-2.5 rounded-lg shadow-lg border border-maroon-700/25">
          Planning an event? Ask {ASSISTANT_NAME} for a quote.
        </div>
      )}

      {/* ONE floating button bottom-right: 60px white circle, 3px maroon ring, assistant logo, green dot */}
      {!open && (
        <button
          type="button"
          onClick={() => {
            setTooltipVisible(false);
            setOpen(true);
          }}
          aria-label={`Open ${ASSISTANT_NAME}, ${ASSISTANT_TAGLINE}`}
          className="fixed bottom-5 right-5 z-40 w-[60px] h-[60px] rounded-full bg-white border-[3px] border-maroon-700 shadow-lg flex items-center justify-center hover:scale-105 transition-transform duration-200"
        >
          <Image
            src="/assistant-logo.png"
            alt={ASSISTANT_NAME}
            width={36}
            height={36}
            className="w-9 h-9 object-contain"
          />
          <span
            className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white"
            aria-hidden="true"
          />
        </button>
      )}

      {/* Chat Panel */}
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={`${ASSISTANT_NAME}, ${ASSISTANT_TAGLINE}`}
          className="fixed inset-0 sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[360px] sm:h-[560px] z-50 bg-white sm:rounded-lg shadow-2xl border border-cream-300 flex flex-col overflow-hidden"
        >
          {/* Maroon Header */}
          <div className="bg-maroon-700 text-white px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0">
                <Image
                  src="/assistant-logo.png"
                  alt={ASSISTANT_NAME}
                  width={26}
                  height={26}
                  className="w-6 h-6 object-contain"
                />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">{ASSISTANT_NAME}</p>
                <p className="text-[11px] text-cream-200">{ASSISTANT_TAGLINE}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded hover:bg-maroon-800 text-white"
              aria-label={`Close ${ASSISTANT_NAME} chat`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-cream-100">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-lg text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-maroon-700 text-white"
                      : "bg-white text-charcoal border border-cream-300"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {loading && messages[messages.length - 1]?.role === "user" && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-lg bg-white border border-cream-300 text-sm text-muted flex gap-1">
                  <span className="animate-bounce">.</span>
                  <span className="animate-bounce" style={{ animationDelay: "0.15s" }}>.</span>
                  <span className="animate-bounce" style={{ animationDelay: "0.3s" }}>.</span>
                </div>
              </div>
            )}

            {/* Callback mini-form */}
            {callbackOpen && (
              <form
                onSubmit={submitCallback}
                className="bg-white p-3.5 rounded-lg border border-maroon-700/30 space-y-2"
              >
                <p className="text-xs font-semibold text-maroon-700">
                  Request a front-desk callback
                </p>
                {cbSent ? (
                  <p className="text-xs text-emerald-700 font-semibold">
                    Saved. Our team will call you shortly.
                  </p>
                ) : (
                  <>
                    <input
                      required
                      placeholder="Your name"
                      value={cbName}
                      onChange={(e) => setCbName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-cream-300 text-xs"
                    />
                    <input
                      required
                      placeholder="Phone number"
                      value={cbPhone}
                      onChange={(e) => setCbPhone(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-cream-300 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-1.5 rounded bg-maroon-700 text-white text-xs font-semibold"
                      >
                        Request Callback
                      </button>
                      <button
                        type="button"
                        onClick={() => setCallbackOpen(false)}
                        className="px-2.5 py-1.5 rounded border border-cream-300 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                )}
              </form>
            )}

            <div ref={endRef} />
          </div>

          {/* Quick-action chips */}
          <div className="px-3 py-2 bg-white border-t border-cream-300 flex gap-1.5 overflow-x-auto shrink-0">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(undefined, chip)}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-md bg-cream-100 text-charcoal hover:bg-cream-200 border border-cream-300 font-medium"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={sendMessage}
            className="p-2.5 bg-white border-t border-cream-300 flex gap-2 shrink-0"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              maxLength={500}
              className="flex-1 text-sm px-3 py-2 rounded-md border border-cream-300 focus:outline-none focus:border-maroon-700"
            />
            <button
              type="submit"
              disabled={loading}
              className="p-2.5 rounded-md bg-maroon-700 text-white hover:bg-maroon-800 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Persistent small footer inside panel */}
          <div className="px-3 py-2 bg-cream-100 border-t border-cream-300 flex items-center justify-between text-[11px] font-semibold text-maroon-700 shrink-0">
            <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`} className="inline-flex items-center gap-1 hover:underline">
              <Phone className="w-3 h-3" /> Call
            </a>
            <a
              href={`https://wa.me/${whatsapp}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
            >
              <MessageCircle className="w-3 h-3" /> WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setCallbackOpen(!callbackOpen)}
              className="inline-flex items-center gap-1 hover:underline"
            >
              <PhoneCall className="w-3 h-3" /> Request a callback
            </button>
          </div>
        </div>
      )}
    </>
  );
}
