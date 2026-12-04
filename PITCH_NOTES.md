# PITCH NOTES — Hotel Toppers Corner, Mount Abu

## 2-Minute Live Demo Script for the Owner Meeting

1. **0:00 – 0:30 | First Impression & Brand Match (`/`)**
   - Show the maroon & gold top phone ticker (`+91 99284 00300`, `+91 73003 04473`), hero image of the 1.2 acre lawn, beige ticker strip (`PET FRIENDLY ✦ DAM-FACING LAWNS ...`), and the clean 6-room grid (`₹3,150` to `₹9,999`).
   - Point out that every piece of text, price, and offer is now **live from the database** — no developer needed to update rates or content.

2. **0:30 – 1:00 | Live Price Update in Admin (`/admin/rooms` → `/`)**
   - Log into `/admin/login` with 1-click **Owner** (`owner@demo.com` / `demo123`).
   - Open **Rooms & Rates**, change **Deluxe AC Room** base price from `₹3,150` to `₹3,350`, click **Save Changes**.
   - Switch back to `/` and refresh — the new price updates immediately on the public site and in the booking engine. (Change it back to `₹3,150` after!)

3. **1:00 – 1:30 | Aravi Assistant & Lead Capture (`Aravi` → `/admin/leads`)**
   - Click the round **Aravi** button at the bottom-right.
   - Tap **"Check availability"** or ask *"Is the Tree House available this weekend and do you allow pets?"*
   - Tap **"Talk to the hotel"** → **"Request a callback"** with a test name and phone number.
   - Open `/admin/leads` → show the new **CALLBACK** lead with the `ARAVI` badge, `Needs Human Reply` flag, full chat transcript under **Aravi Chats**, and **1-click WhatsApp Reply**.

4. **1:30 – 2:00 | Direct Booking Savings & Daily Summary (`/admin`)**
   - Point to the **Direct Booking Savings (18% OTA Commission Saved)** card showing how much commission is saved on Website + Aravi bookings.
   - Click **Send Daily Summary (WhatsApp)** to show how the owner receives occupancy, today/tomorrow check-ins, and revenue in one tap.

---

## Facts to Confirm with the Owner Before Going Live
1. **10% Direct Offer (`DIRECT10`):** Confirm whether to offer a 10% direct website discount in production (currently labelled *"Demo offer"* inside `/book`).
2. **Review & Listing Links:** Confirm the exact Google Business Profile review URL and TripAdvisor listing URL.
3. **Wedding & Event Capacity:** Confirm the exact maximum guest capacity for the 1.2 acre lawn before publishing capacity numbers.
4. **GST & Tax Display:** Confirm whether room tariffs (`₹3,150`–`₹9,999`) are quoted exclusive of GST (`12%` / `18%`) on the main cards.
5. **Razorpay Live Keys & Domain:** Connect the hotel's live Razorpay Merchant ID and `hoteltopperscorner.com` DNS on Vercel.
