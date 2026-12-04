# Hotel Toppers Corner, Mount Abu — Dynamic Resort Platform & PMS

A full-stack Next.js 14 + Prisma + Tailwind CSS + Framer Motion hospitality platform and Property Management System (PMS) built as a pitch demo for **Hotel Toppers Corner, Mount Abu** (Opposite St. Mary's School, Mount Abu, Rajasthan 307501).

## Quick Start (Zero-Setup Local Demo)

```bash
npm install
npx prisma db push
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Admin Logins (`/admin/login`)

All demo staff accounts use password **`demo123`** (also available via 1-click Demo Login buttons):
- **Owner:** `owner@demo.com` (`OWNER`)
- **General Manager:** `manager@demo.com` (`MANAGER`)
- **Front Desk:** `frontdesk@demo.com` (`FRONTDESK`)

Use the floating **Admin Demo / Guest View** button in the top-right corner to switch between Guest View and Admin View anytime.

## Key Features
- **Public Guest Website:** Ken-Burns hero slider, live date-range availability widget, 6 real room categories (`₹3,150`–`₹9,999`), 4-step direct booking engine with GST calculation, Razorpay Test Mode & Pay at Hotel, downloadable PDF invoice, WhatsApp confirmation deep link, Nimantran menu & table reservation, interactive OpenStreetMap attractions map, 1.2-acre Wedding/Event lead capture, AI Concierge (Anthropic `claude-sonnet-4-6` with rule-based fallback), English/Hindi toggle, and `/pitch` Before-vs-After comparison.
- **Admin PMS Dashboard (`/admin`):** 18% OTA Commission Saved widget, Recharts revenue & source analytics, Bookings manager + manual walk-in creation + CSV export + PDF invoices, 14-day Availability Calendar with date blocking, Seasonal/Weekend/Peak Rates editor, Guests CRM, Leads pipeline with 1-click WhatsApp reply, Housekeeping unit tracker, Offers/Reviews/Blog CMS, and Financial Reports.

## Deploying to Vercel & Supabase
1. Create a Supabase Postgres project and copy `DATABASE_URL` into Vercel Environment Variables.
2. Update `prisma/schema.prisma` datasource provider from `sqlite` to `postgresql` and run `npx prisma db push && npm run seed`.
3. Optionally set `ANTHROPIC_API_KEY` for live AI Concierge responses and `NEXT_PUBLIC_RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` for live payments.
# HOTEL
