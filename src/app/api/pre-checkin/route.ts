import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { bookingCode, phone, idProofType, idProofNumber } = await req.json();
    if (!bookingCode || !phone || !idProofType || !idProofNumber) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const booking = await prisma.booking.findFirst({
      where: {
        bookingCode: String(bookingCode).trim().toUpperCase(),
      },
      include: { guest: true, roomType: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking reference not found" }, { status: 404 });
    }

    await prisma.guest.update({
      where: { id: booking.guestId },
      data: {
        idProofType: String(idProofType),
        idProofNumber: String(idProofNumber),
        preCheckedIn: true,
      },
    });

    return NextResponse.json({
      ok: true,
      guestName: booking.guest.name,
      roomName: booking.roomType.name,
      bookingCode: booking.bookingCode,
    });
  } catch {
    return NextResponse.json({ error: "Failed to save pre-check-in" }, { status: 500 });
  }
}
