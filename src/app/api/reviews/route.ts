import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const reviewSchema = z.object({
  guestName: z.string().min(2),
  location: z.string().min(2),
  rating: z.number().int().min(1).max(5).default(5),
  comment: z.string().min(10),
  roomTypeId: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get("all") === "true";

    const reviews = await prisma.review.findMany({
      where: includeAll ? {} : { status: "APPROVED" },
      include: { roomType: { select: { name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ reviews });
  } catch {
    return NextResponse.json({ error: "Failed to load reviews" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please complete all review fields" }, { status: 400 });
    }
    const review = await prisma.review.create({
      data: {
        guestName: parsed.data.guestName,
        location: parsed.data.location,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        roomTypeId: parsed.data.roomTypeId || null,
        source: "Website Guest",
        status: "PENDING",
      },
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
