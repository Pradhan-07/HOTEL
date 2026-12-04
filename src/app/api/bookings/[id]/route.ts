import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const booking = await prisma.booking.findFirst({
      where: {
        OR: [{ id: params.id }, { bookingCode: params.id }],
      },
      include: {
        roomType: true,
        roomUnit: true,
        guest: true,
      },
    });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    return NextResponse.json({ booking });
  } catch (err) {
    console.error("GET booking detail error:", err);
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { status, paymentStatus, roomUnitId, specialRequests } = body;

    const updated = await prisma.booking.update({
      where: { id: params.id },
      data: {
        ...(status ? { status } : {}),
        ...(paymentStatus ? { paymentStatus } : {}),
        ...(roomUnitId !== undefined ? { roomUnitId } : {}),
        ...(specialRequests !== undefined ? { specialRequests } : {}),
      },
      include: {
        roomType: true,
        roomUnit: true,
        guest: true,
      },
    });

    return NextResponse.json({ booking: updated });
  } catch (err) {
    console.error("PATCH booking error:", err);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
