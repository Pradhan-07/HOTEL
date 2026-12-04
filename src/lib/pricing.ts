import { HOTEL_INFO } from "./hotel-data";

export function countNights(checkIn: Date, checkOut: Date): number {
  const ms = checkOut.getTime() - checkIn.getTime();
  return Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)));
}

export function isPeakDate(date: Date): boolean {
  const m = date.getMonth() + 1; // 1-12
  const d = date.getDate();
  // Peak seasons: May-June summer vacation, Oct-Nov Diwali, Dec 20 - Jan 5 New Year
  if (m === 5 || m === 6) return true;
  if (m === 10 && d >= 15) return true;
  if (m === 11 && d <= 15) return true;
  if (m === 12 && d >= 20) return true;
  if (m === 1 && d <= 5) return true;
  return false;
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 5 || day === 6; // Fri, Sat
}

export function getNightlyRate(
  room: { basePrice: number; weekendPrice: number; peakPrice: number },
  date: Date
): number {
  if (isPeakDate(date)) return room.peakPrice;
  if (isWeekend(date)) return room.weekendPrice;
  return room.basePrice;
}

export function calculateStayQuote(params: {
  room: { basePrice: number; weekendPrice: number; peakPrice: number; taxPercent: number };
  checkIn: Date;
  checkOut: Date;
  pets?: number;
  extraBeds?: number;
  addOnsTotal?: number;
  coupon?: { discountType: string; discountValue: number } | null;
}) {
  const nights = countNights(params.checkIn, params.checkOut);
  let roomTotal = 0;
  for (let i = 0; i < nights; i++) {
    const cur = new Date(params.checkIn);
    cur.setDate(cur.getDate() + i);
    roomTotal += getNightlyRate(params.room, cur);
  }

  const petCharges = (params.pets || 0) * HOTEL_INFO.petFeePerDay * nights;
  const extraBedCharges = (params.extraBeds || 0) * HOTEL_INFO.extraBedFeePerNight * nights;
  const addOnsTotal = params.addOnsTotal || 0;

  const subtotal = roomTotal + petCharges + extraBedCharges + addOnsTotal;

  let discountAmount = 0;
  if (params.coupon) {
    if (params.coupon.discountType === "PERCENT") {
      discountAmount = Math.round((roomTotal * params.coupon.discountValue) / 100);
    } else {
      discountAmount = Math.min(subtotal, params.coupon.discountValue);
    }
  }

  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round((taxable * params.room.taxPercent) / 100);
  const totalAmount = taxable + taxAmount;

  return {
    nights,
    roomTotal,
    petCharges,
    extraBedCharges,
    addOnsTotal,
    subtotal,
    discountAmount,
    taxAmount,
    totalAmount,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
