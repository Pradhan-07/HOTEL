import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateStayQuote, getNightlyRate } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const checkInParam = searchParams.get("checkIn");
    const checkOutParam = searchParams.get("checkOut");
    const guestsParam = Number(searchParams.get("guests") || "2");

    const now = new Date();
    const defaultIn = new Date(now);
    defaultIn.setDate(defaultIn.getDate() + 1);
    defaultIn.setHours(12, 0, 0, 0);

    const defaultOut = new Date(defaultIn);
    defaultOut.setDate(defaultOut.getDate() + 2);

    const checkIn = checkInParam ? new Date(checkInParam + "T12:00:00") : defaultIn;
    const checkOut = checkOutParam ? new Date(checkOutParam + "T10:00:00") : defaultOut;

    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime()) || checkOut <= checkIn) {
      return NextResponse.json({ error: "Invalid check-in or check-out date" }, { status: 400 });
    }

    const roomTypes = await prisma.roomType.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        units: true,
        reviews: { where: { status: "APPROVED" } },
      },
    });

    const overlappingBookings = await prisma.booking.findMany({
      where: {
        status: { not: "CANCELLED" },
        checkIn: { lt: checkOut },
        checkOut: { gt: checkIn },
      },
      select: { roomTypeId: true },
    });

    const overlappingBlocks = await prisma.roomBlock.findMany({
      where: {
        startDate: { lt: checkOut },
        endDate: { gt: checkIn },
      },
      select: { roomTypeId: true },
    });

    const results = roomTypes.map((rt) => {
      const bookedCount = overlappingBookings.filter((b) => b.roomTypeId === rt.id).length;
      const blockedCount = overlappingBlocks.filter((b) => b.roomTypeId === rt.id).length;
      const availableUnits = Math.max(0, rt.totalUnits - bookedCount - blockedCount);
      const quote = calculateStayQuote({
        room: rt,
        checkIn,
        checkOut,
      });

      return {
        ...rt,
        amenities: JSON.parse(rt.amenitiesJson) as string[],
        images: JSON.parse(rt.imagesJson) as string[],
        availableUnits,
        nightlyRate: getNightlyRate(rt, checkIn),
        quote,
        fitsGuests: rt.maxGuests >= guestsParam,
      };
    });

    return NextResponse.json({
      checkIn: checkIn.toISOString().slice(0, 10),
      checkOut: checkOut.toISOString().slice(0, 10),
      rooms: results,
    });
  } catch (err) {
    console.error("Availability error:", err);
    return NextResponse.json({ error: "Failed to check availability" }, { status: 500 });
  }
}
