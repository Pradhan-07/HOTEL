import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const leadSchema = z.object({
  type: z.enum(["WEDDING", "EVENT", "CONTACT", "DINING"]).default("CONTACT"),
  name: z.string().min(2),
  phone: z.string().min(7),
  email: z.string().email().optional().or(z.literal("")),
  eventDate: z.string().optional(),
  guestCount: z.number().int().optional(),
  budget: z.string().optional(),
  message: z.string().min(3),
});

export async function GET() {
  try {
    const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ leads });
  } catch {
    return NextResponse.json({ error: "Failed to load leads" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid enquiry details" }, { status: 400 });
    }
    const lead = await prisma.lead.create({
      data: {
        ...parsed.data,
        email: parsed.data.email || null,
      },
    });
    console.log(`[MockNotification] New ${lead.type} enquiry from ${lead.name} (${lead.phone})`);
    return NextResponse.json({ lead }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save enquiry" }, { status: 500 });
  }
}
