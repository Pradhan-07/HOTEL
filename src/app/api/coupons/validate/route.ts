import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { code, nights = 1 } = await req.json();
    if (!code) {
      return NextResponse.json({ error: "Enter a coupon code" }, { status: 400 });
    }
    const coupon = await prisma.coupon.findUnique({
      where: { code: String(code).toUpperCase().trim() },
    });

    if (!coupon || !coupon.active) {
      return NextResponse.json({ error: "Invalid or expired coupon code" }, { status: 404 });
    }
    if (nights < coupon.minNights) {
      return NextResponse.json(
        { error: `Code ${coupon.code} requires at least ${coupon.minNights} nights` },
        { status: 400 }
      );
    }

    return NextResponse.json({ coupon });
  } catch {
    return NextResponse.json({ error: "Failed to validate coupon" }, { status: 500 });
  }
}
