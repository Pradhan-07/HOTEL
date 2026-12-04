import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { name, phone, email, roomName, checkIn, checkOut } = await req.json();
    if (!phone && !email) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const existing = await prisma.lead.findFirst({
      where: {
        type: "ABANDONED",
        phone: String(phone || email),
        status: "NEW",
      },
    });
    if (existing) return NextResponse.json({ ok: true, id: existing.id });

    const lead = await prisma.lead.create({
      data: {
        type: "ABANDONED",
        source: "WEBSITE",
        name: name || "Website Guest",
        phone: phone || email || "Unknown",
        email: email || null,
        eventDate: checkIn ? `${checkIn} to ${checkOut}` : null,
        message: `Started booking ${roomName || "a room"} (${checkIn} -> ${checkOut}) without completing payment.`,
        status: "NEW",
        needsHumanReply: true,
      },
    });
    return NextResponse.json({ ok: true, id: lead.id });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
