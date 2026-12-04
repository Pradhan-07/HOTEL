import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const guests = await prisma.guest.findMany({
      include: {
        bookings: {
          include: { roomType: { select: { name: true } } },
          orderBy: { checkIn: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ guests });
  } catch {
    return NextResponse.json({ error: "Failed to load guests" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, isRepeat, notes, birthday, anniversary } = await req.json();
    const guest = await prisma.guest.update({
      where: { id },
      data: {
        ...(isRepeat !== undefined ? { isRepeat } : {}),
        ...(notes !== undefined ? { notes } : {}),
        ...(birthday !== undefined ? { birthday } : {}),
        ...(anniversary !== undefined ? { anniversary } : {}),
      },
    });
    return NextResponse.json({ guest });
  } catch {
    return NextResponse.json({ error: "Failed to update guest" }, { status: 500 });
  }
}
