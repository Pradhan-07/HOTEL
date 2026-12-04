import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const rooms = await prisma.roomType.findMany({
      orderBy: { sortOrder: "asc" },
      include: { units: true },
    });
    return NextResponse.json({ rooms });
  } catch {
    return NextResponse.json({ error: "Failed to load rooms" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, basePrice, weekendPrice, peakPrice, minStay, taxPercent, totalUnits, description, active } =
      await req.json();
    const updated = await prisma.roomType.update({
      where: { id },
      data: {
        ...(basePrice !== undefined ? { basePrice: Number(basePrice) } : {}),
        ...(weekendPrice !== undefined ? { weekendPrice: Number(weekendPrice) } : {}),
        ...(peakPrice !== undefined ? { peakPrice: Number(peakPrice) } : {}),
        ...(minStay !== undefined ? { minStay: Number(minStay) } : {}),
        ...(taxPercent !== undefined ? { taxPercent: Number(taxPercent) } : {}),
        ...(totalUnits !== undefined ? { totalUnits: Number(totalUnits) } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(active !== undefined ? { active: Boolean(active) } : {}),
      },
    });
    revalidatePath("/", "layout");
    revalidatePath("/rooms");
    return NextResponse.json({ room: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update room" }, { status: 500 });
  }
}
