import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [roomTypes, bookings, blocks] = await Promise.all([
      prisma.roomType.findMany({ orderBy: { sortOrder: "asc" }, include: { units: true } }),
      prisma.booking.findMany({
        where: { status: { not: "CANCELLED" } },
        include: { guest: { select: { name: true } }, roomType: { select: { name: true } } },
        orderBy: { checkIn: "asc" },
      }),
      prisma.roomBlock.findMany({
        include: { roomType: { select: { name: true } } },
        orderBy: { startDate: "asc" },
      }),
    ]);

    return NextResponse.json({ roomTypes, bookings, blocks });
  } catch {
    return NextResponse.json({ error: "Failed to load calendar" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { roomTypeId, startDate, endDate, reason } = await req.json();
    if (!roomTypeId || !startDate || !endDate) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const block = await prisma.roomBlock.create({
      data: {
        roomTypeId,
        startDate: new Date(startDate + "T12:00:00"),
        endDate: new Date(endDate + "T10:00:00"),
        reason: reason || "Maintenance / Owner Block",
      },
      include: { roomType: { select: { name: true } } },
    });
    return NextResponse.json({ block }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create block" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await prisma.roomBlock.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete block" }, { status: 500 });
  }
}
