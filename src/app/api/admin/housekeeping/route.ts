import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const units = await prisma.roomUnit.findMany({
      include: { roomType: { select: { name: true, slug: true } } },
      orderBy: { unitNumber: "asc" },
    });
    return NextResponse.json({ units });
  } catch {
    return NextResponse.json({ error: "Failed to load housekeeping" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, housekeepingStatus, assignedTo, notes } = await req.json();
    const updated = await prisma.roomUnit.update({
      where: { id },
      data: {
        ...(housekeepingStatus ? { housekeepingStatus } : {}),
        ...(assignedTo !== undefined ? { assignedTo } : {}),
        ...(notes !== undefined ? { notes } : {}),
      },
      include: { roomType: { select: { name: true, slug: true } } },
    });
    return NextResponse.json({ unit: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update room unit" }, { status: 500 });
  }
}
