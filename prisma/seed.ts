import { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import { REAL_FAQS, NIMANTRAN_MENU, POLICIES } from "../src/lib/hotel-data";

const prisma = new PrismaClient();

function hashPassword(pw: string) {
  return crypto.createHash("sha256").update(pw + "htc_salt_2026").digest("hex");
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  d.setHours(12, 0, 0, 0);
  return d;
}

async function main() {
  console.log("Seeding Hotel Toppers Corner dynamic database...");

  await prisma.booking.deleteMany();
  await prisma.roomBlock.deleteMany();
  await prisma.roomUnit.deleteMany();
  await prisma.review.deleteMany();
  await prisma.roomType.deleteMany();
  await prisma.guest.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.mitraSession.deleteMany();
  await prisma.package.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.galleryItem.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.siteContent.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.user.deleteMany();

  // 1. Staff / Admin Users
  await prisma.user.createMany({
    data: [
      {
        name: "Owner Account",
        email: "owner@demo.com",
        passwordHash: hashPassword("demo123"),
        role: "OWNER",
      },
      {
        name: "General Manager",
        email: "manager@demo.com",
        passwordHash: hashPassword("demo123"),
        role: "MANAGER",
      },
      {
        name: "Front Desk",
        email: "frontdesk@demo.com",
        passwordHash: hashPassword("demo123"),
        role: "FRONTDESK",
      },
    ],
  });

  // 2. Real 6 Room Types
  const roomTypesData = [
    {
      slug: "deluxe-ac-room",
      name: "Deluxe AC Room",
      nameHi: "डीलक्स एसी रूम",
      tagline: "2 guests · Garden view · Free Wi-Fi",
      taglineHi: "2 मेहमान · गार्डन व्यू · मुफ्त वाई-फाई",
      description:
        "Air-conditioned room with attached bathroom, orthopaedic mattress and a view of the garden. Complimentary breakfast is included.",
      descriptionHi:
        "बगीचे के नज़ारे, ऑर्थोपेडिक गद्दे और अटैच्ड बाथरूम वाला एसी कमरा। नाश्ता शामिल है।",
      maxGuests: 2,
      basePrice: 3150,
      weekendPrice: 3550,
      peakPrice: 4200,
      totalUnits: 4,
      minStay: 1,
      taxPercent: 12,
      breakfastIncluded: true,
      dinnerIncluded: false,
      petFriendly: true,
      active: true,
      amenitiesJson: JSON.stringify([
        "Air Conditioning",
        "Orthopaedic Mattress",
        "Free Wi-Fi",
        "Garden View",
        "Breakfast Included",
        "Tea/Coffee Maker",
        "24x7 Hot Water",
        "Pet-Friendly (Ground Floor)",
      ]),
      imagesJson: JSON.stringify([
        "/images/deluxe-room.webp",
        "/images/16-1024x768.webp",
        "/images/hero-lawn-2.webp",
      ]),
      sortOrder: 1,
    },
    {
      slug: "super-deluxe-ac-room",
      name: "Super Deluxe AC Room",
      nameHi: "सुपर डीलक्स एसी रूम",
      tagline: "2-3 adults · Garden view · Free Wi-Fi",
      taglineHi: "2-3 वयस्क · गार्डन व्यू · मुफ्त वाई-फाई",
      description:
        "Larger air-conditioned room with seating area, dressing vanity and garden pathway views. Complimentary breakfast is included.",
      descriptionHi:
        "बैठने की जगह, ड्रेसिंग वैनिटी और बगीचे के नज़ारे वाला बड़ा एसी कमरा। नाश्ता शामिल है।",
      maxGuests: 3,
      basePrice: 4860,
      weekendPrice: 5400,
      peakPrice: 6200,
      totalUnits: 3,
      minStay: 1,
      taxPercent: 12,
      breakfastIncluded: true,
      dinnerIncluded: false,
      petFriendly: true,
      active: true,
      amenitiesJson: JSON.stringify([
        "King Bed + Seating Area",
        "Dressing Vanity",
        "Air Conditioning",
        "Free Wi-Fi",
        "Garden Pathway View",
        "Breakfast Included",
        "LED TV",
        "Pet-Friendly",
      ]),
      imagesJson: JSON.stringify([
        "/images/super-deluxe-room.webp",
        "/images/AC-super-deluxe-room2-of-hotel-toppers-corner-mount-abu-1024x768.webp",
        "/images/AC-super-deluxe-room3-of-hotel-toppers-corner-mount-abu-1024x768.webp",
        "/images/AC-super-deluxe-room5-of-hotel-toppers-corner-mount-abu-1024x768.webp",
      ]),
      sortOrder: 2,
    },
    {
      slug: "family-four-bed-ac-room",
      name: "Family Four Bed AC Room",
      nameHi: "फैमिली फोर बेड एसी रूम",
      tagline: "4-6 guests · Garden view · Free Wi-Fi",
      taglineHi: "4-6 मेहमान · गार्डन व्यू · मुफ्त वाई-फाई",
      description:
        "Two double beds in an air-conditioned family room with direct access to the garden lawn. Complimentary breakfast is included.",
      descriptionHi:
        "दो डबल बेड और लॉन तक सीधी पहुँच वाला एसी पारिवारिक कमरा। नाश्ता शामिल है।",
      maxGuests: 6,
      basePrice: 6500,
      weekendPrice: 7200,
      peakPrice: 8400,
      totalUnits: 2,
      minStay: 1,
      taxPercent: 12,
      breakfastIncluded: true,
      dinnerIncluded: false,
      petFriendly: true,
      active: true,
      amenitiesJson: JSON.stringify([
        "Two Double Beds (4-6 Guests)",
        "Direct Lawn Access",
        "Air Conditioning",
        "Wardrobe Space",
        "Free Wi-Fi",
        "Breakfast Included",
        "Pet-Friendly",
      ]),
      imagesJson: JSON.stringify([
        "/images/family-room.webp",
        "/images/21-1024x768.webp",
        "/images/hero-lawn-1.webp",
      ]),
      sortOrder: 3,
    },
    {
      slug: "gazebo-garden-view-cottage",
      name: "Gazebo Garden View Cottage",
      nameHi: "गज़ेबो गार्डन व्यू कॉटेज",
      tagline: "2-3 guests · Garden view · Free Wi-Fi",
      taglineHi: "2-3 मेहमान · गार्डन व्यू · मुफ्त वाई-फाई",
      description:
        "Glass-walled cottage with 270-degree views of the garden lawn and surrounding hills. Complimentary breakfast is included.",
      descriptionHi:
        "कांच की दीवारों वाला कॉटेज जहाँ से बगीचे और पहाड़ियों का 270-डिग्री नज़ारा दिखता है।",
      maxGuests: 3,
      basePrice: 6800,
      weekendPrice: 7500,
      peakPrice: 8900,
      totalUnits: 2,
      minStay: 1,
      taxPercent: 12,
      breakfastIncluded: true,
      dinnerIncluded: false,
      petFriendly: true,
      active: true,
      amenitiesJson: JSON.stringify([
        "270-Degree Glass Walls",
        "Private Sit-Out",
        "King Size Bed",
        "Air Conditioning",
        "Free Wi-Fi",
        "Breakfast Included",
        "Pet-Friendly",
      ]),
      imagesJson: JSON.stringify([
        "/images/gazebo-cottage.webp",
        "/images/6-1024x768.webp",
        "/images/19-1024x768.webp",
      ]),
      sortOrder: 4,
    },
    {
      slug: "static-caravan",
      name: "Static Caravan",
      nameHi: "स्टैटिक कारवां",
      tagline: "2 adults · Private lawn · Free Wi-Fi",
      taglineHi: "2 वयस्क · निजी लॉन · मुफ्त वाई-फाई",
      description:
        "Air-conditioned glamping caravan with a private enclosed lawn, breakfast and dinner included.",
      descriptionHi:
        "निजी लॉन के साथ एसी ग्लैम्पिंग कारवां। नाश्ता और रात का खाना दोनों शामिल हैं।",
      maxGuests: 2,
      basePrice: 4500,
      weekendPrice: 5100,
      peakPrice: 5900,
      totalUnits: 2,
      minStay: 1,
      taxPercent: 12,
      breakfastIncluded: true,
      dinnerIncluded: true,
      petFriendly: true,
      active: true,
      amenitiesJson: JSON.stringify([
        "Private Enclosed Lawn",
        "Wood-Finish Caravan",
        "Breakfast & Dinner Included",
        "Air Conditioning",
        "Free Wi-Fi",
        "Pet-Friendly",
      ]),
      imagesJson: JSON.stringify([
        "/images/static-caravan.webp",
        "/images/Caravan-bedroom-hotel-toppers-corner-mount-abu-1-1024x768.webp",
        "/images/26-1024x768.webp",
      ]),
      sortOrder: 5,
    },
    {
      slug: "tree-house",
      name: "Tree House",
      nameHi: "ट्री हाउस",
      tagline: "2-3 guests · Canopy view · Free Wi-Fi",
      taglineHi: "2-3 मेहमान · कैनोपी व्यू · मुफ्त वाई-फाई",
      description:
        "Elevated wooden room built among the trees with a private balcony overlooking the grounds. Complimentary breakfast is included.",
      descriptionHi:
        "पेड़ों के बीच बना लकड़ी का कमरा और निजी बालकनी। नाश्ता शामिल है।",
      maxGuests: 3,
      basePrice: 9999,
      weekendPrice: 11200,
      peakPrice: 12999,
      totalUnits: 1,
      minStay: 1,
      taxPercent: 18,
      breakfastIncluded: true,
      dinnerIncluded: false,
      petFriendly: false,
      active: true,
      amenitiesJson: JSON.stringify([
        "Private Balcony",
        "Wooden Interior",
        "Dam & Lawn Outlook",
        "Air Conditioning",
        "Free Wi-Fi",
        "Breakfast Included",
      ]),
      imagesJson: JSON.stringify([
        "/images/tree-house.webp",
        "/images/29-1024x768.webp",
        "/images/30-1024x768.webp",
      ]),
      sortOrder: 6,
    },
  ];

  const createdRooms: Array<{ id: string; slug: string; basePrice: number; taxPercent: number; totalUnits: number }> = [];
  const unitMap: Record<string, string[]> = {};

  for (const rt of roomTypesData) {
    const created = await prisma.roomType.create({ data: rt });
    createdRooms.push(created);
    unitMap[created.id] = [];

    const prefixMap: Record<string, string> = {
      "deluxe-ac-room": "DLX",
      "super-deluxe-ac-room": "SDLX",
      "family-four-bed-ac-room": "FAM",
      "gazebo-garden-view-cottage": "GAZ",
      "static-caravan": "CRV",
      "tree-house": "TREE",
    };
    const prefix = prefixMap[created.slug] || "RM";
    const statuses = ["CLEAN", "INSPECTED", "DIRTY", "CLEAN"];
    const staff = ["Ramesh K.", "Sita Devi", "Mahesh B.", "Kavita S."];

    for (let i = 1; i <= created.totalUnits; i++) {
      const unit = await prisma.roomUnit.create({
        data: {
          roomTypeId: created.id,
          unitNumber: `${prefix}-10${i}`,
          floor: created.slug === "tree-house" ? "Canopy" : "Ground / Garden",
          housekeepingStatus: statuses[(i - 1) % statuses.length],
          assignedTo: staff[(i - 1) % staff.length],
        },
      });
      unitMap[created.id].push(unit.id);
    }
  }

  // 3. Packages (Managed from Admin)
  await prisma.package.createMany({
    data: [
      {
        slug: "weekend-stay",
        title: "Weekend Stay Package",
        titleHi: "वीकेंड स्टे पैकेज",
        subtitle: "2 Nights · Deluxe or Super Deluxe Room",
        description: "Two-night weekend stay with daily breakfast, evening bonfire access and late check-out subject to availability.",
        priceLabel: "From ₹6,300 / 2 nights",
        inclusionsJson: JSON.stringify(["2 nights AC accommodation", "Daily breakfast", "Evening lawn bonfire", "Free parking & Wi-Fi"]),
        image: "/images/deluxe-room.webp",
        sortOrder: 1,
      },
      {
        slug: "family-package",
        title: "Family Garden Package",
        titleHi: "फैमिली गार्डन पैकेज",
        subtitle: "4-6 Guests · Family Four Bed AC Room",
        description: "Designed for families travelling with kids or pets, with direct access to the 1.2 acre lawn and Nimantran dining.",
        priceLabel: "From ₹6,500 / night",
        inclusionsJson: JSON.stringify(["Family Four Bed AC Room", "Breakfast for all guests", "1.2 acre lawn access", "Pet-friendly (₹800/day extra)"]),
        image: "/images/family-room.webp",
        sortOrder: 2,
      },
      {
        slug: "honeymoon-stay",
        title: "Honeymoon & Couple Stay",
        titleHi: "हनीमून और कपल स्टे",
        subtitle: "Gazebo Garden Cottage or Tree House",
        description: "Private stay in our 270-degree glass Gazebo Cottage or elevated Tree House with an optional candlelight lawn dinner.",
        priceLabel: "From ₹6,800 / night",
        inclusionsJson: JSON.stringify(["Gazebo Cottage or Tree House", "Daily breakfast", "Optional lawn dinner setup", "Evening acoustic music"]),
        image: "/images/gazebo-cottage.webp",
        sortOrder: 3,
      },
      {
        slug: "group-corporate-retreat",
        title: "Group & Corporate Retreat",
        titleHi: "ग्रुप और कॉर्पोरेट रिट्रीट",
        subtitle: "Multiple rooms · Lawn meetings & bonfire",
        description: "Book multiple rooms with outdoor lawn space for team meetings, high-speed Wi-Fi and group Rajasthani meals.",
        priceLabel: "Custom group quote",
        inclusionsJson: JSON.stringify(["Multi-room block booking", "Fast Wi-Fi & seating", "Nimantran group meals", "Skydiving & trek coordination"]),
        image: "/images/hero-lawn-2.webp",
        sortOrder: 4,
      },
      {
        slug: "lawn-wedding",
        title: "Wedding on the 1.2 Acre Lawn",
        titleHi: "1.2 एकड़ लॉन पर शादी",
        subtitle: "Outdoor dam-facing lawn + 14 rooms",
        description: "Host your wedding ceremony, sangeet and reception on our 1.2 acre dam-facing lawn with full-property room blocks.",
        priceLabel: "Custom wedding quote",
        inclusionsJson: JSON.stringify(["1.2 acre outdoor lawn", "All 14 rooms available", "Nimantran catering", "On-site parking"]),
        image: "/images/hero-lawn-1.webp",
        sortOrder: 5,
      },
    ],
  });

  // 4. Nimantran Menu Items (DB-driven)
  let menuOrder = 1;
  for (const cat of NIMANTRAN_MENU) {
    for (const item of cat.items) {
      await prisma.menuItem.create({
        data: {
          category: cat.category,
          name: item.name,
          description: item.desc,
          price: item.price,
          veg: item.veg,
          popular: item.popular,
          active: true,
          sortOrder: menuOrder++,
        },
      });
    }
  }

  // 5. Gallery Items (DB-driven)
  const gallerySeed = [
    { src: "/images/hero-lawn-1.webp", title: "1.2 acre dam-facing lawn", category: "Lawns" },
    { src: "/images/hero-lawn-2.webp", title: "Evening view over the garden", category: "Lawns" },
    { src: "/images/gazebo-cottage.webp", title: "Gazebo Garden View Cottage", category: "Rooms" },
    { src: "/images/tree-house.webp", title: "Tree House", category: "Rooms" },
    { src: "/images/static-caravan.webp", title: "Static Caravan with private lawn", category: "Rooms" },
    { src: "/images/deluxe-room.webp", title: "Deluxe AC Room", category: "Rooms" },
    { src: "/images/super-deluxe-room.webp", title: "Super Deluxe AC Room", category: "Rooms" },
    { src: "/images/family-room.webp", title: "Family Four Bed AC Room", category: "Rooms" },
    { src: "/images/campfire-night.webp", title: "Evening bonfire and music", category: "Activities" },
    { src: "/images/skydiving.webp", title: "Skydiving near Mount Abu", category: "Activities" },
    { src: "/images/1-1-1024x768.webp", title: "Nimantran dining", category: "Food" },
    { src: "/images/19-1024x768.webp", title: "Garden lawn seating", category: "Events" },
    { src: "/images/6-1024x768.webp", title: "Glass Gazebo interior", category: "Rooms" },
    { src: "/images/29-1024x768.webp", title: "Tree House balcony view", category: "Rooms" },
  ];
  for (let i = 0; i < gallerySeed.length; i++) {
    await prisma.galleryItem.create({
      data: { ...gallerySeed[i], sortOrder: i + 1 },
    });
  }

  // 6. Coupons (Demo offer)
  await prisma.coupon.createMany({
    data: [
      {
        code: "DIRECT10",
        description: "Demo offer: 10% off on direct website bookings",
        discountType: "PERCENT",
        discountValue: 10,
        minNights: 1,
        active: true,
        validUntil: "2027-03-31",
        usageCount: 14,
      },
      {
        code: "WINTERABU15",
        description: "Demo offer: 15% off on 2+ night stays",
        discountType: "PERCENT",
        discountValue: 15,
        minNights: 2,
        active: true,
        validUntil: "2027-02-28",
        usageCount: 8,
      },
      {
        code: "PETLOVE",
        description: "Demo offer: ₹500 off on pet-friendly garden stays",
        discountType: "FLAT",
        discountValue: 500,
        minNights: 1,
        active: true,
        validUntil: "2027-06-30",
        usageCount: 5,
      },
    ],
  });

  // 7. Demo Guests & ~40 Demo Bookings (Last 90 days + Next 30 days)
  const demoGuestProfiles = [
    { name: "Aarav Patel", phone: "+91 9825011223", email: "aarav.patel@example.com", city: "Ahmedabad", isRepeat: true },
    { name: "Sneha Kulkarni", phone: "+91 9822044556", email: "sneha.k@example.com", city: "Pune", isRepeat: false },
    { name: "Karanveer Singhania", phone: "+91 9811099887", email: "karan.s@example.com", city: "Jaipur", isRepeat: true },
    { name: "Neha & Siddharth Joshi", phone: "+91 9879512345", email: "neha.joshi@example.com", city: "Surat", isRepeat: false },
    { name: "Manish Agarwal", phone: "+91 9829054321", email: "manish.a@example.com", city: "Udaipur", isRepeat: true },
    { name: "Pooja & Devansh Shah", phone: "+91 9820187654", email: "pooja.shah@example.com", city: "Mumbai", isRepeat: false },
    { name: "Harshvardhan Rathore", phone: "+91 9414077889", email: "harsh.r@example.com", city: "Jodhpur", isRepeat: false },
    { name: "Ritu Verma", phone: "+91 9818022334", email: "ritu.verma@example.com", city: "Delhi", isRepeat: true },
    { name: "Nikhil Deshpande", phone: "+91 9765033445", email: "nikhil.d@example.com", city: "Vadodara", isRepeat: false },
    { name: "Anjali & Kabir Kapoor", phone: "+91 9833066778", email: "kabir.k@example.com", city: "Mumbai", isRepeat: true },
    { name: "Gaurav Bansal", phone: "+91 9826055443", email: "gaurav.b@example.com", city: "Indore", isRepeat: false },
    { name: "Tanvi Malhotra", phone: "+91 9810244332", email: "tanvi.m@example.com", city: "Gurugram", isRepeat: false },
  ];

  const guests = [];
  for (const gp of demoGuestProfiles) {
    const g = await prisma.guest.create({
      data: { ...gp, notes: "Demo Data guest profile" },
    });
    guests.push(g);
  }

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const sources = ["WEBSITE", "WEBSITE", "ARAVI", "WHATSAPP", "PHONE", "OTA", "WALK_IN"];
  const offsets = [
    -84, -81, -77, -74, -70, -66, -63, -59, -55, -51,
    -48, -44, -40, -37, -33, -29, -26, -22, -19, -15,
    -12, -9, -6, -4, -2, -1, 0, 0, 1, 2,
    4, 6, 8, 10, 13, 16, 19, 22, 25, 28,
  ];

  for (let i = 0; i < offsets.length; i++) {
    const offset = offsets[i];
    const nights = (i % 3) + 1;
    const checkIn = addDays(today, offset);
    const checkOut = addDays(checkIn, nights);
    const room = createdRooms[i % createdRooms.length];
    const guest = guests[i % guests.length];
    const source = sources[i % sources.length];
    const units = unitMap[room.id];
    const roomUnitId = units[i % units.length];

    let status = "CONFIRMED";
    let paymentStatus = "PAID";
    if (offset + nights < 0) {
      status = i % 15 === 0 ? "CANCELLED" : "CHECKED_OUT";
      paymentStatus = status === "CANCELLED" ? "REFUNDED" : "PAID";
    } else if (offset <= 0 && offset + nights > 0) {
      status = "CHECKED_IN";
      paymentStatus = "PAID";
    } else {
      status = i % 5 === 0 ? "PENDING" : "CONFIRMED";
      paymentStatus = status === "PENDING" ? "PENDING" : "PAID";
    }

    const pets = i % 6 === 0 && room.slug !== "tree-house" ? 1 : 0;
    const subtotal = room.basePrice * nights + pets * 800 * nights;
    const discountAmount = source === "WEBSITE" ? Math.round(subtotal * 0.1) : 0;
    const taxable = subtotal - discountAmount;
    const taxAmount = Math.round((taxable * room.taxPercent) / 100);
    const totalAmount = taxable + taxAmount;

    await prisma.booking.create({
      data: {
        bookingCode: `HTC-${202600 + i + 1}`,
        roomTypeId: room.id,
        roomUnitId,
        guestId: guest.id,
        checkIn,
        checkOut,
        nights,
        adults: Math.min(2 + (i % 2), 4),
        children: i % 4 === 0 ? 1 : 0,
        pets,
        extraBeds: 0,
        addOnsJson: "[]",
        couponCode: source === "WEBSITE" ? "DIRECT10" : null,
        discountAmount,
        subtotal,
        taxAmount,
        totalAmount,
        paymentMethod: source === "WEBSITE" || source === "MITRA" ? "RAZORPAY_TEST" : "PAY_AT_HOTEL",
        paymentStatus,
        status,
        source,
        specialRequests: "Demo Data booking",
        isDemo: true,
        createdAt: addDays(checkIn, -5),
      },
    });
  }

  // 8. Demo Leads
  await prisma.lead.createMany({
    data: [
      {
        type: "WEDDING",
        source: "WEBSITE",
        name: "Raghav & Ishita Parikh",
        phone: "+91 9825199001",
        email: "parikh.events@example.com",
        eventDate: "2027-02-14",
        guestCount: 150,
        budget: "₹6,00,000 – ₹8,50,000",
        message: "Looking to book the 1.2 acre dam-facing lawn and all 14 rooms for a 2-day wedding (Demo Data).",
        status: "QUOTED",
        needsHumanReply: false,
      },
      {
        type: "CALLBACK",
        source: "ARAVI",
        name: "Suresh Desai",
        phone: "+91 9898011234",
        message: "Requested a callback via Aravi for Family Four Bed AC Room availability.",
        status: "NEW",
        needsHumanReply: true,
      },
    ],
  });

  // 9. SiteContent (Dynamic settings, hero, ticker, faqs, policies, activities, events)
  await prisma.siteContent.createMany({
    data: [
      {
        key: "settings",
        valueJson: JSON.stringify({
          hotelName: "Hotel Toppers Corner, Mount Abu",
          address: "Opposite St. Mary's School, Mount Abu, Rajasthan 307501",
          phone1: "+91 99284 00300",
          phone2: "+91 73003 04473",
          whatsapp: "919928400300",
          email: "info@hoteltopperscorner.com",
          checkInTime: "12:00 PM",
          checkOutTime: "10:00 AM",
          petFeePerDay: 800,
          commissionPercent: 18,
          topBarPrefix: "For Exclusive Booking Experience, Please Call At —",
          topBarSuffix: "Direct Reservations Best Rate Guaranteed",
          beigeTickerItems: [
            "PET FRIENDLY",
            "DAM-FACING LAWNS",
            "LIVE ACOUSTIC EVENINGS",
            "BREAKFAST INCLUDED",
            "1.2 ACRE LAWN",
            "SKYDIVING NEARBY",
            "BOOK DIRECT +91 99284 00300",
          ],
          googleReviewUrl: "https://www.google.com/search?q=Hotel+Toppers+Corner+Mount+Abu+reviews",
          tripAdvisorUrl: "https://www.tripadvisor.in/",
        }),
      },
      {
        key: "hero",
        valueJson: JSON.stringify({
          title: "Hotel Toppers Corner, Mount Abu",
          titleHi: "होटल टॉपर्स कॉर्नर, माउंट आबू",
          subtitle:
            "Garden hotel opposite St. Mary's School, 2.6 km from Nakki Lake. Air-conditioned rooms, a 1.2 acre lawn and Rajasthani food at Nimantran.",
          subtitleHi:
            "सेंट मैरी स्कूल के सामने, नक्की झील से 2.6 किमी दूर। एसी कमरे, 1.2 एकड़ लॉन और निमंत्रण में राजस्थानी भोजन।",
          image: "/images/hero-lawn-1.webp",
        }),
      },
      {
        key: "faqs",
        valueJson: JSON.stringify(REAL_FAQS),
      },
      {
        key: "policies",
        valueJson: JSON.stringify(POLICIES),
      },
      {
        key: "activities",
        valueJson: JSON.stringify([
          {
            title: "Skydiving nearby",
            description: "Tandem skydiving zone in Mount Abu, with pickup coordination from the front desk.",
            image: "/images/19-1024x768.webp",
            distanceBadge: "Pickup available",
            icon: "skydiving",
            order: 1,
          },
          {
            title: "Evening bonfire and acoustic music",
            description: "Lawn bonfires with live guitar music and hot snacks from Nimantran.",
            image: "/images/campfire-night.webp",
            distanceBadge: "On the 1.2 acre lawn",
            icon: "bonfire",
            order: 2,
          },
          {
            title: "Nakki Lake 2.6 km",
            description: "Five-minute drive to boating, lakeside walks and local cafes.",
            image: "/images/hero-lawn-1.webp",
            distanceBadge: "2.6 km from the hotel",
            icon: "lake",
            order: 3,
          },
          {
            title: "Pet-friendly 1.2 acre lawns",
            description: "Open garden space for pets; ₹800 per pet per day.",
            image: "/images/hero-lawn-2.webp",
            distanceBadge: "Ground-floor rooms",
            icon: "pets",
            order: 4,
          },
        ]),
      },
      {
        key: "events",
        valueJson: JSON.stringify({
          heading: "Weddings and events on our 1.2 acre lawn",
          description:
            "Our 1.2 acre dam-facing lawn hosts outdoor weddings, family functions and corporate meetings. Accommodation, Wi-Fi and Rajasthani catering from Nimantran are available on the property.",
        }),
      },
    ],
  });

  // 10. Blog Posts
  await prisma.blogPost.createMany({
    data: [
      {
        slug: "things-to-do-in-mount-abu",
        title: "Things to Do in Mount Abu: Nakki Lake, Dilwara and Skydiving",
        excerpt:
          "Distances and practical travel notes from Hotel Toppers Corner, opposite St. Mary's School.",
        coverImage: "/images/skydiving.webp",
        content: `Hotel Toppers Corner is located opposite St. Mary's School, 2.0 km from Mount Abu Central Bus Stand and 2.6 km from Nakki Lake.\n\n1. Nakki Lake (2.6 km)\n2. Dilwara Jain Temples (4.2 km)\n3. Sunset Point (3.8 km)\n4. Skydiving near Achalgarh (9.5 km)\n5. Guru Shikhar Peak (15.5 km)`,
      },
      {
        slug: "pet-friendly-stay-mount-abu",
        title: "Travelling with Pets to Mount Abu",
        excerpt:
          "Practical details on our 1.2 acre enclosed lawn and ground-floor garden rooms.",
        coverImage: "/images/hero-lawn-2.webp",
        content: `We welcome pets across our 1.2 acre garden lawns and ground-floor rooms (Deluxe, Super Deluxe, Family Four Bed, Gazebo Cottage and Static Caravan) at ₹800 per pet per day.`,
      },
    ],
  });

  console.log("Dynamic seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
