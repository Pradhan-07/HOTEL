import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateStayQuote } from "@/lib/pricing";
import { ADD_ONS } from "@/lib/hotel-data";
import { z } from "zod";

const createBookingSchema = z.object({
  roomTypeId: z.string().min(1),
  checkIn: z.string().min(1),
  checkOut: z.string().min(1),
  adults: z.number().int().min(1).max(10).default(2),
  children: z.number().int().min(0).max(6).default(0),
  pets: z.number().int().min(0).max(4).default(0),
  extraBeds: z.number().int().min(0).max(3).default(0),
  addOnIds: z.array(z.string()).default([]),
  couponCode: z.string().optional().nullable(),
  guestName: z.string().min(2),
  guestPhone: z.string().min(7),
  guestEmail: z.string().email().optional().or(z.literal("")),
  guestCity: z.string().optional(),
  specialRequests: z.string().optional(),
  paymentMethod: z.enum(["RAZORPAY_TEST", "PAY_AT_HOTEL", "MANUAL"]).default("PAY_AT_HOTEL"),
  source: z.enum(["WEBSITE", "PHONE", "WHATSAPP", "OTA", "WALK_IN"]).default("WEBSITE"),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const bookings = await prisma.booking.findMany({
      where: {
        ...(status && status !== "ALL" ? { status } : {}),
        ...(q
          ? {
              OR: [
                { bookingCode: { contains: q } },
                { guest: { name: { contains: q } } },
                { guest: { phone: { contains: q } } },
              ],
            }
          : {}),
      },
      include: {
        roomType: { select: { name: true, slug: true, taxPercent: true } },
        roomUnit: { select: { unitNumber: true } },
        guest: true,
      },
      orderBy: { checkIn: "desc" },
    });

    return NextResponse.json({ bookings });
  } catch (err) {
    console.error("GET bookings error:", err);
    return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const checkIn = new Date(data.checkIn + "T12:00:00");
    const checkOut = new Date(data.checkOut + "T10:00:00");

    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime()) || checkOut <= checkIn) {
      return NextResponse.json({ error: "Check-out must be after check-in" }, { status: 400 });
    }

    const roomType = await prisma.roomType.findUnique({
      where: { id: data.roomTypeId },
      include: { units: true },
    });
    if (!roomType) {
      return NextResponse.json({ error: "Room type not found" }, { status: 404 });
    }

    if (data.pets > 0 && !roomType.petFriendly) {
      return NextResponse.json(
        { error: `${roomType.name} does not allow pets. Please choose a garden-level suite.` },
        { status: 400 }
      );
    }

    // Overbooking prevention: check overlapping bookings and blocks
    const overlappingBookings = await prisma.booking.findMany({
      where: {
        roomTypeId: roomType.id,
        status: { not: "CANCELLED" },
        checkIn: { lt: checkOut },
        checkOut: { gt: checkIn },
      },
      select: { roomUnitId: true },
    });

    const overlappingBlocks = await prisma.roomBlock.findMany({
      where: {
        roomTypeId: roomType.id,
        startDate: { lt: checkOut },
        endDate: { gt: checkIn },
      },
    });

    const occupiedCount = overlappingBookings.length + overlappingBlocks.length;
    if (occupiedCount >= roomType.totalUnits) {
      return NextResponse.json(
        { error: "Sorry, this room category is sold out for the selected dates." },
        { status: 409 }
      );
    }

    const takenUnitIds = new Set(overlappingBookings.map((b) => b.roomUnitId).filter(Boolean));
    const freeUnit = roomType.units.find((u) => !takenUnitIds.has(u.id)) || roomType.units[0] || null;

    // Add-ons
    const selectedAddOns = ADD_ONS.filter((a) => data.addOnIds.includes(a.id)).map((a) => ({
      id: a.id,
      name: a.name,
      price: a.price,
    }));
    const addOnsTotal = selectedAddOns.reduce((sum, a) => sum + a.price, 0);

    // Coupon
    let coupon = null;
    if (data.couponCode) {
      const found = await prisma.coupon.findUnique({
        where: { code: data.couponCode.toUpperCase().trim() },
      });
      if (found && found.active) {
        coupon = found;
        await prisma.coupon.update({
          where: { id: found.id },
          data: { usageCount: { increment: 1 } },
        });
      }
    }

    const quote = calculateStayQuote({
      room: roomType,
      checkIn,
      checkOut,
      pets: data.pets,
      extraBeds: data.extraBeds,
      addOnsTotal,
      coupon,
    });

    // Upsert guest by phone
    const existingGuest = await prisma.guest.findUnique({
      where: { phone: data.guestPhone.trim() },
    });

    const guest = existingGuest
      ? await prisma.guest.update({
          where: { id: existingGuest.id },
          data: {
            name: data.guestName.trim(),
            email: data.guestEmail || existingGuest.email,
            city: data.guestCity || existingGuest.city,
            isRepeat: true,
          },
        })
      : await prisma.guest.create({
          data: {
            name: data.guestName.trim(),
            phone: data.guestPhone.trim(),
            email: data.guestEmail || null,
            city: data.guestCity || null,
          },
        });

    const bookingCode = `HTC-${Math.floor(100000 + Math.random() * 900000)}`;
    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        roomTypeId: roomType.id,
        roomUnitId: freeUnit?.id || null,
        guestId: guest.id,
        checkIn,
        checkOut,
        nights: quote.nights,
        adults: data.adults,
        children: data.children,
        pets: data.pets,
        extraBeds: data.extraBeds,
        addOnsJson: JSON.stringify(selectedAddOns),
        couponCode: coupon?.code || null,
        discountAmount: quote.discountAmount,
        subtotal: quote.subtotal,
        taxAmount: quote.taxAmount,
        totalAmount: quote.totalAmount,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod === "RAZORPAY_TEST" ? "PAID" : "PENDING",
        status: "CONFIRMED",
        source: data.source,
        specialRequests: data.specialRequests || null,
        isDemo: false,
      },
      include: {
        roomType: true,
        roomUnit: true,
        guest: true,
      },
    });

    // Mock email notification log
    console.log(
      `[MockEmailService] Sent booking confirmation ${bookingCode} to ${guest.email || guest.phone} — Total ₹${quote.totalAmount}`
    );

    return NextResponse.json({ booking, quote }, { status: 201 });
  } catch (err) {
    console.error("POST booking error:", err);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
