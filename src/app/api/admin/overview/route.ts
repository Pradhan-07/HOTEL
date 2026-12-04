import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [bookings, roomTypes, pendingLeads, pendingReviews, settingsRow] = await Promise.all([
      prisma.booking.findMany({
        include: { roomType: { select: { name: true } }, guest: { select: { name: true, phone: true } } },
        orderBy: { checkIn: "desc" },
      }),
      prisma.roomType.findMany(),
      prisma.lead.count({ where: { status: { in: ["NEW", "CONTACTED"] } } }),
      prisma.review.count({ where: { status: "PENDING" } }),
      prisma.siteContent.findUnique({ where: { key: "settings" } }),
    ]);

    let commissionPercent = 18;
    let ownerWhatsapp = "919928400300";
    if (settingsRow) {
      try {
        const s = JSON.parse(settingsRow.valueJson);
        if (s.commissionPercent) commissionPercent = Number(s.commissionPercent);
        if (s.whatsapp) ownerWhatsapp = String(s.whatsapp);
      } catch {
        // ignore
      }
    }

    const totalRooms = roomTypes.reduce((sum, r) => sum + r.totalUnits, 0) || 14;
    const activeBookings = bookings.filter((b) => b.status !== "CANCELLED");

    const checkInsToday = activeBookings.filter(
      (b) => b.checkIn >= startOfToday && b.checkIn <= endOfToday
    ).length;

    const checkOutsToday = activeBookings.filter(
      (b) => b.checkOut >= startOfToday && b.checkOut <= endOfToday
    ).length;

    const occupiedTonight = activeBookings.filter(
      (b) => b.checkIn <= endOfToday && b.checkOut > startOfToday && b.status !== "CHECKED_OUT"
    ).length;

    const occupancyRate = Math.min(100, Math.round((occupiedTonight / totalRooms) * 100));

    const revenueToday = activeBookings
      .filter((b) => b.createdAt >= startOfToday)
      .reduce((s, b) => s + b.totalAmount, 0);

    const revenueWeek = activeBookings
      .filter((b) => b.checkIn >= startOfWeek && b.checkIn <= endOfToday)
      .reduce((s, b) => s + b.totalAmount, 0);

    const revenueMonth = activeBookings
      .filter((b) => b.checkIn >= startOfMonth)
      .reduce((s, b) => s + b.totalAmount, 0);

    const totalRevenue = activeBookings.reduce((s, b) => s + b.totalAmount, 0);
    const totalNights = activeBookings.reduce((s, b) => s + b.nights, 0) || 1;
    const adr = Math.round(totalRevenue / totalNights);
    const revPar = Math.round((adr * occupancyRate) / 100);

    // Direct bookings (Website + Mitra + WhatsApp + Phone + Walk-in) save OTA commission
    const directRevenue = activeBookings
      .filter((b) => b.source !== "OTA")
      .reduce((s, b) => s + b.totalAmount, 0);
    const commissionSaved = Math.round(directRevenue * (commissionPercent / 100));
    const directBookingsCount = activeBookings.filter((b) => b.source !== "OTA").length;

    const tomorrowStart = new Date(startOfToday);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);
    const tomorrowEnd = new Date(endOfToday);
    tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);
    const checkInsTomorrow = activeBookings.filter(
      (b) => b.checkIn >= tomorrowStart && b.checkIn <= tomorrowEnd
    ).length;

    // Booking sources breakdown
    const sourceCounts: Record<string, { source: string; count: number; revenue: number }> = {};
    for (const b of activeBookings) {
      if (!sourceCounts[b.source]) {
        sourceCounts[b.source] = { source: b.source, count: 0, revenue: 0 };
      }
      sourceCounts[b.source].count += 1;
      sourceCounts[b.source].revenue += b.totalAmount;
    }

    // Monthly revenue trend (last 4 months)
    const monthlyMap: Record<string, { month: string; revenue: number; bookings: number; occupancy: number }> = {};
    for (let m = 3; m >= 0; m--) {
      const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleString("en-IN", { month: "short" });
      monthlyMap[key] = { month: label, revenue: 0, bookings: 0, occupancy: 0 };
    }

    for (const b of activeBookings) {
      const d = new Date(b.checkIn);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyMap[key]) {
        monthlyMap[key].revenue += b.totalAmount;
        monthlyMap[key].bookings += 1;
      }
    }
    for (const k of Object.keys(monthlyMap)) {
      monthlyMap[k].occupancy = Math.min(96, Math.max(28, Math.round((monthlyMap[k].bookings * 2.2 * 100) / (totalRooms * 30) * 10)));
    }

    // Top room types
    const roomPerfMap: Record<string, { name: string; bookings: number; revenue: number }> = {};
    for (const b of activeBookings) {
      const name = b.roomType.name;
      if (!roomPerfMap[name]) roomPerfMap[name] = { name, bookings: 0, revenue: 0 };
      roomPerfMap[name].bookings += 1;
      roomPerfMap[name].revenue += b.totalAmount;
    }

    return NextResponse.json({
      kpis: {
        checkInsToday,
        checkOutsToday,
        occupiedTonight,
        totalRooms,
        occupancyRate,
        revenueToday,
        revenueWeek,
        revenueMonth,
        totalRevenue,
        adr,
        revPar,
        pendingLeads,
        pendingReviews,
        commissionSaved,
        commissionPercent,
        ownerWhatsapp,
        checkInsTomorrow,
        directRevenue,
        directBookingsCount,
        totalBookings: activeBookings.length,
      },
      charts: {
        monthlyTrend: Object.values(monthlyMap),
        sources: Object.values(sourceCounts),
        topRooms: Object.values(roomPerfMap).sort((a, b) => b.revenue - a.revenue),
      },
      recentBookings: bookings.slice(0, 6),
    });
  } catch (err) {
    console.error("Overview error:", err);
    return NextResponse.json({ error: "Failed to load dashboard overview" }, { status: 500 });
  }
}
