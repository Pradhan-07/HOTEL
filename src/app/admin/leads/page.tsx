"use client";

import React, { useEffect, useState } from "react";
import { MessageCircle, Bot, AlertCircle } from "lucide-react";
import { useApp } from "@/components/Providers";

interface LeadItem {
  id: string;
  type: string;
  source: string;
  name: string;
  phone: string;
  email: string | null;
  eventDate: string | null;
  guestCount: number | null;
  budget: string | null;
  message: string;
  status: string;
  needsHumanReply: boolean;
}

interface MitraSessionItem {
  id: string;
  sessionId: string;
  guestName: string | null;
  guestPhone: string | null;
  messagesJson: string;
  needsHumanReply: boolean;
  updatedAt: string;
}

export default function AdminLeadsPage() {
  const { showToast } = useApp();
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [sessions, setSessions] = useState<MitraSessionItem[]>([]);
  const [tab, setTab] = useState<"leads" | "mitra">("leads");

  const load = () => {
    fetch("/api/leads")
      .then((r) => r.json())
      .then((d) => {
        if (d.leads) setLeads(d.leads);
      });
    fetch("/api/admin/marketing")
      .then((r) => r.json())
      .then((d) => {
        if (d.mitraSessions) setSessions(d.mitraSessions);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Lead moved to ${status}`);
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-forest-900">
            Leads, Enquiries &amp; Aravi Transcripts
          </h1>
          <p className="text-xs text-charcoal/70">
            Wedding, event, dining, callback, abandoned booking and Aravi chat leads.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setTab("leads")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              tab === "leads"
                ? "bg-forest-800 text-white"
                : "bg-white border border-forest-900/15 text-forest-900"
            }`}
          >
            Leads Pipeline ({leads.length})
          </button>
          <button
            onClick={() => setTab("mitra")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
              tab === "mitra"
                ? "bg-forest-800 text-white"
                : "bg-white border border-forest-900/15 text-forest-900"
            }`}
          >
            <Bot className="w-3.5 h-3.5" /> Aravi Chats ({sessions.length})
          </button>
        </div>
      </div>

      {tab === "leads" ? (
        <div className="space-y-4">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="bg-white p-6 rounded-2xl border border-forest-900/10 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-forest-900 text-gold-400 text-[11px] font-bold">
                    {lead.type}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-cream-200 text-charcoal text-[10px] font-bold">
                    {lead.source}
                  </span>
                  {lead.needsHumanReply && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-bold">
                      <AlertCircle className="w-3 h-3" /> Needs Human Reply
                    </span>
                  )}
                  <h2 className="font-serif text-lg font-semibold text-forest-900">{lead.name}</h2>
                  <span className="text-xs text-charcoal/60">{lead.phone}</span>
                </div>
                <p className="text-sm text-charcoal/80">{lead.message}</p>
                <div className="flex flex-wrap gap-3 text-xs text-charcoal/65">
                  {lead.eventDate && <span>Date: <strong>{lead.eventDate}</strong></span>}
                  {lead.guestCount && <span>Guests: <strong>{lead.guestCount}</strong></span>}
                  {lead.budget && <span>Budget: <strong>{lead.budget}</strong></span>}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <select
                  value={lead.status}
                  onChange={(e) => updateStatus(lead.id, e.target.value)}
                  className="px-3 py-2 rounded-xl border border-forest-900/15 text-xs font-semibold bg-white"
                >
                  {["NEW", "CONTACTED", "QUOTED", "CONFIRMED", "WON", "LOST"].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                <a
                  href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                    `Namaste ${lead.name}! Thank you for your ${lead.type.toLowerCase()} enquiry at Hotel Toppers Corner, Mount Abu.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Reply
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-forest-900/10 text-center text-sm text-muted">
              No Aravi chat transcripts recorded yet. Open the Aravi button on the guest site to test it.
            </div>
          ) : (
            sessions.map((s) => {
              const msgs = JSON.parse(s.messagesJson || "[]") as Array<{ role: string; text: string }>;
              return (
                <div key={s.id} className="bg-white p-5 rounded-2xl border border-forest-900/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-forest-900">
                      Session: {s.guestName || s.sessionId} {s.guestPhone ? `(${s.guestPhone})` : ""}
                    </span>
                    {s.needsHumanReply && (
                      <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-bold">
                        Needs Human Reply
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto bg-cream-100 p-3 rounded-xl text-xs">
                    {msgs.map((m, idx) => (
                      <p key={idx}>
                        <strong className={m.role === "user" ? "text-maroon-700" : "text-charcoal"}>
                          {m.role === "user" ? "Guest: " : "Aravi: "}
                        </strong>
                        {m.text}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
