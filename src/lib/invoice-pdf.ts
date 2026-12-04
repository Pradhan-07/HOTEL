import { jsPDF } from "jspdf";

export interface InvoiceBooking {
  bookingCode: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  pets: number;
  extraBeds: number;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  couponCode?: string | null;
  paymentMethod: string;
  paymentStatus: string;
  guest: { name: string; phone: string; email?: string | null; city?: string | null };
  roomType: { name: string; taxPercent: number };
  roomUnit?: { unitNumber: string } | null;
}

export function downloadBookingInvoicePdf(b: InvoiceBooking) {
  const doc = new jsPDF();

  doc.setFillColor(14, 31, 22);
  doc.rect(0, 0, 210, 34, "F");

  doc.setTextColor(212, 176, 106);
  doc.setFontSize(20);
  doc.text("Hotel Toppers Corner, Mount Abu", 14, 16);

  doc.setTextColor(240, 236, 226);
  doc.setFontSize(9);
  doc.text("Opposite St. Mary's School, Mount Abu, Rajasthan 307501 | +91 9928400300", 14, 24);

  doc.setTextColor(26, 29, 27);
  doc.setFontSize(14);
  doc.text(`Booking Invoice: ${b.bookingCode}`, 14, 48);

  doc.setFontSize(10);
  doc.text(`Guest: ${b.guest.name} (${b.guest.phone})`, 14, 58);
  if (b.guest.email) doc.text(`Email: ${b.guest.email}`, 14, 64);

  doc.text(`Suite: ${b.roomType.name}${b.roomUnit ? ` (${b.roomUnit.unitNumber})` : ""}`, 14, 74);
  doc.text(
    `Check-In: ${new Date(b.checkIn).toDateString()} (12:00 PM)  |  Check-Out: ${new Date(
      b.checkOut
    ).toDateString()} (10:00 AM)`,
    14,
    80
  );
  doc.text(
    `Guests: ${b.adults} Adults, ${b.children} Children, ${b.pets} Pet(s), ${b.extraBeds} Extra Bed(s)`,
    14,
    86
  );

  doc.line(14, 94, 196, 94);

  let y = 104;
  doc.text(`Stay & Extras Subtotal (${b.nights} night/s)`, 14, y);
  doc.text(`INR ${b.subtotal.toLocaleString("en-IN")}`, 160, y);

  if (b.discountAmount > 0) {
    y += 8;
    doc.text(`Direct Booking Discount (${b.couponCode || "PROMO"})`, 14, y);
    doc.text(`- INR ${b.discountAmount.toLocaleString("en-IN")}`, 160, y);
  }

  y += 8;
  doc.text(`GST (${b.roomType.taxPercent}%)`, 14, y);
  doc.text(`INR ${b.taxAmount.toLocaleString("en-IN")}`, 160, y);

  y += 6;
  doc.line(14, y, 196, y);

  y += 10;
  doc.setFontSize(12);
  doc.text("Total Amount", 14, y);
  doc.text(`INR ${b.totalAmount.toLocaleString("en-IN")}`, 160, y);

  y += 14;
  doc.setFontSize(9);
  doc.setTextColor(90, 90, 90);
  doc.text(`Payment Method: ${b.paymentMethod} | Status: ${b.paymentStatus}`, 14, y);
  doc.text("Thank you for booking directly with Hotel Toppers Corner, Mount Abu!", 14, y + 8);

  doc.save(`${b.bookingCode}-Invoice.pdf`);
}
