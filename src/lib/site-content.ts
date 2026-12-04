import { prisma } from "./prisma";
import { HOTEL_INFO, REAL_FAQS, POLICIES } from "./hotel-data";

export interface SiteSettings {
  hotelName: string;
  address: string;
  phone1: string;
  phone2: string;
  whatsapp: string;
  email: string;
  checkInTime: string;
  checkOutTime: string;
  petFeePerDay: number;
  commissionPercent: number;
  topBarPrefix: string;
  topBarSuffix: string;
  beigeTickerItems: string[];
  googleReviewUrl: string;
  tripAdvisorUrl: string;
}

export interface ActivityItem {
  title: string;
  description: string;
  image: string;
  distanceBadge?: string;
  icon: "skydiving" | "bonfire" | "lake" | "pets";
  order: number;
}

export interface EventsContent {
  heading: string;
  description: string;
  capacity?: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  hotelName: "Hotel Toppers Corner, Mount Abu",
  address: HOTEL_INFO.address,
  phone1: "+91 99284 00300",
  phone2: "+91 73003 04473",
  whatsapp: HOTEL_INFO.whatsapp,
  email: HOTEL_INFO.email,
  checkInTime: HOTEL_INFO.checkInTime,
  checkOutTime: HOTEL_INFO.checkOutTime,
  petFeePerDay: HOTEL_INFO.petFeePerDay,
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
  googleReviewUrl: HOTEL_INFO.googleReviewUrl,
  tripAdvisorUrl: "https://www.tripadvisor.in/",
};

export const DEFAULT_ACTIVITIES: ActivityItem[] = [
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
];

export async function getSiteContentMap() {
  const rows = await prisma.siteContent.findMany();
  const map: Record<string, unknown> = {};
  for (const r of rows) {
    try {
      map[r.key] = JSON.parse(r.valueJson);
    } catch {
      // ignore malformed
    }
  }

  // Normalize activities in case older format exists
  const rawActivities = Array.isArray(map.activities) ? map.activities : DEFAULT_ACTIVITIES;
  const activities: ActivityItem[] = rawActivities
    .map((a: Record<string, unknown>, idx: number) => ({
      title: String(a.title || DEFAULT_ACTIVITIES[idx]?.title || ""),
      description: String(a.description || a.detail || DEFAULT_ACTIVITIES[idx]?.description || ""),
      image: String(a.image || DEFAULT_ACTIVITIES[idx]?.image || "/images/hero-lawn-1.webp"),
      distanceBadge: a.distanceBadge ? String(a.distanceBadge) : DEFAULT_ACTIVITIES[idx]?.distanceBadge,
      icon: (a.icon as ActivityItem["icon"]) || DEFAULT_ACTIVITIES[idx]?.icon || "lake",
      order: Number(a.order || idx + 1),
    }))
    .sort((a, b) => a.order - b.order);

  return {
    settings: { ...DEFAULT_SETTINGS, ...(map.settings as Partial<SiteSettings> | undefined) },
    hero: (map.hero as {
      title: string;
      titleHi?: string;
      subtitle: string;
      subtitleHi?: string;
      image: string;
    }) || {
      title: "Hotel Toppers Corner, Mount Abu",
      titleHi: "होटल टॉपर्स कॉर्नर, माउंट आबू",
      subtitle:
        "Garden hotel opposite St. Mary's School, 2.6 km from Nakki Lake. Air-conditioned rooms, a 1.2 acre lawn and Rajasthani food at Nimantran.",
      subtitleHi:
        "सेंट मैरी स्कूल के सामने, नक्की झील से 2.6 किमी दूर। एसी कमरे, 1.2 एकड़ लॉन और निमंत्रण में राजस्थानी भोजन।",
      image: "/images/hero-lawn-1.webp",
    },
    faqs: (map.faqs as Array<{ q: string; a: string }>) || REAL_FAQS,
    policies: (map.policies as Array<{ title: string; detail: string }>) || POLICIES,
    activities,
    events: (map.events as EventsContent) || {
      heading: "Weddings and events on a 1.2 acre lawn",
      description:
        "Our 1.2 acre dam-facing lawn hosts outdoor weddings, family functions and corporate meetings. Accommodation, Wi-Fi and Rajasthani catering from Nimantran are available on the property.",
    },
  };
}
