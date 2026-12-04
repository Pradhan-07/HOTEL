import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [coupons, siteContent, blogs, packages, gallery, mitraSessions] = await Promise.all([
      prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.siteContent.findMany(),
      prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.package.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.galleryItem.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.mitraSession.findMany({ orderBy: { updatedAt: "desc" }, take: 25 }),
    ]);
    return NextResponse.json({ coupons, siteContent, blogs, packages, gallery, mitraSessions });
  } catch {
    return NextResponse.json({ error: "Failed to load marketing data" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body.kind === "coupon") {
      const coupon = await prisma.coupon.create({
        data: {
          code: String(body.code).toUpperCase().trim(),
          description: body.description || "Demo offer",
          discountType: body.discountType || "PERCENT",
          discountValue: Number(body.discountValue || 10),
          minNights: Number(body.minNights || 1),
          active: true,
        },
      });
      revalidatePath("/", "layout");
      return NextResponse.json({ coupon }, { status: 201 });
    }
    if (body.kind === "blog") {
      const slug = String(body.title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const post = await prisma.blogPost.create({
        data: {
          slug: `${slug}-${Date.now().toString().slice(-4)}`,
          title: body.title,
          excerpt: body.excerpt,
          content: body.content,
          coverImage: body.coverImage || "/images/hero-lawn-1.webp",
          published: true,
        },
      });
      revalidatePath("/guide");
      return NextResponse.json({ post }, { status: 201 });
    }
    if (body.kind === "gallery") {
      const item = await prisma.galleryItem.create({
        data: {
          src: body.src,
          title: body.title,
          category: body.category || "Lawns",
          sortOrder: 99,
        },
      });
      revalidatePath("/gallery");
      return NextResponse.json({ item }, { status: 201 });
    }
    if (body.kind === "package") {
      const slug = String(body.title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const pkg = await prisma.package.create({
        data: {
          slug: `${slug}-${Date.now().toString().slice(-3)}`,
          title: body.title,
          subtitle: body.subtitle || "",
          description: body.description || "",
          priceLabel: body.priceLabel || "Custom quote",
          inclusionsJson: JSON.stringify(body.inclusions || ["Breakfast included"]),
          image: body.image || "/images/deluxe-room.webp",
          active: true,
        },
      });
      revalidatePath("/packages");
      return NextResponse.json({ package: pkg }, { status: 201 });
    }
    return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Failed to create item" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (body.kind === "coupon") {
      const coupon = await prisma.coupon.update({
        where: { id: body.id },
        data: { active: Boolean(body.active) },
      });
      return NextResponse.json({ coupon });
    }
    if (body.kind === "package") {
      const pkg = await prisma.package.update({
        where: { id: body.id },
        data: {
          ...(body.active !== undefined ? { active: Boolean(body.active) } : {}),
          ...(body.priceLabel !== undefined ? { priceLabel: String(body.priceLabel) } : {}),
        },
      });
      revalidatePath("/packages");
      return NextResponse.json({ package: pkg });
    }
    if (body.kind === "siteContent") {
      const updated = await prisma.siteContent.upsert({
        where: { key: body.key },
        update: { valueJson: JSON.stringify(body.value) },
        create: { key: body.key, valueJson: JSON.stringify(body.value) },
      });
      revalidatePath("/", "layout");
      return NextResponse.json({ siteContent: updated });
    }
    return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
  }
}
