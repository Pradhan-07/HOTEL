"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone, MessageSquare, Send, X } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export function FloatingWidgets() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  const [chatOpen, setChatOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hello. Ask me about room rates, check-in timings, pet policy, Nimantran dining or directions from Nakki Lake.",
    },
  ]);

  if (isAdmin) return null;

  const sendMessage = async (e?: React.FormEvent, quickPrompt?: string) => {
    e?.preventDefault();
    const text = (quickPrompt ?? input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    if (!quickPrompt) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply || "Please call +91 99284 00300 for assistance." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "You can reach our front desk at +91 99284 00300." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {chatOpen && (
        <div className="w-80 sm:w-96 bg-white rounded-lg shadow-lg border border-cream-300 overflow-hidden flex flex-col max-h-[440px] mb-1">
          <div className="bg-maroon-700 text-white px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Front Desk Assistant</p>
              <p className="text-[11px] text-cream-200">Hotel Toppers Corner, Mount Abu</p>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              className="text-cream-200 hover:text-white"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-cream-100">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-lg text-xs sm:text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-maroon-700 text-white"
                      : "bg-white text-charcoal border border-cream-300"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-muted px-2">Typing...</div>}
          </div>

          <div className="px-3 py-2 bg-white border-t border-cream-300 flex gap-1.5 overflow-x-auto">
            {["Room rates", "Pet policy", "Nimantran menu"].map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(undefined, qp)}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-md bg-cream-100 text-charcoal hover:bg-cream-200 border border-cream-300"
              >
                {qp}
              </button>
            ))}
            <Link
              href="/book"
              className="shrink-0 text-[11px] px-2.5 py-1 rounded-md bg-maroon-700 text-white font-semibold"
            >
              Book
            </Link>
          </div>

          <form onSubmit={sendMessage} className="p-2.5 bg-white border-t border-cream-300 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about rooms, pets, timings..."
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
        </div>
      )}

      {/* Stacked small solid buttons: Call, WhatsApp, Concierge icon */}
      <a
        href="tel:+919928400300"
        className="w-11 h-11 rounded-full bg-maroon-700 text-white shadow-md hover:bg-maroon-800 transition-colors flex items-center justify-center"
        aria-label="Call Hotel Toppers Corner"
        title="Call +91 99284 00300"
      >
        <Phone className="w-4 h-4" />
      </a>

      <a
        href="https://wa.me/919928400300?text=Hello%2C%20I%20would%20like%20to%20inquire%20about%20a%20room%20at%20Hotel%20Toppers%20Corner%2C%20Mount%20Abu."
        target="_blank"
        rel="noopener noreferrer"
        className="w-11 h-11 rounded-full bg-[#25D366] text-white shadow-md hover:bg-[#1fb858] transition-colors flex items-center justify-center"
        aria-label="WhatsApp Hotel Toppers Corner"
        title="WhatsApp +91 99284 00300"
      >
        <MessageCircle className="w-5 h-5" />
      </a>

      <button
        onClick={() => setChatOpen(!chatOpen)}
        className="w-11 h-11 rounded-full bg-charcoal text-gold-400 shadow-md hover:bg-maroon-900 transition-colors flex items-center justify-center"
        aria-label="Open Front Desk Assistant"
        title="Ask Front Desk Assistant"
      >
        <MessageSquare className="w-4 h-4" />
      </button>
    </div>
  );
}
