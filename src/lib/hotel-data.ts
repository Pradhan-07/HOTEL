export const HOTEL_INFO = {
  name: "Hotel Toppers Corner",
  city: "Mount Abu",
  state: "Rajasthan",
  pin: "307501",
  address: "Opposite St. Mary's School, Mount Abu, Rajasthan 307501",
  phones: ["+91 9928400300", "+91 7300304473"],
  whatsapp: "919928400300",
  email: "info@hoteltopperscorner.com",
  checkInTime: "12:00 PM",
  checkOutTime: "10:00 AM",
  petFeePerDay: 800,
  extraBedFeePerNight: 750,
  lawnSize: "1.2 acre",
  busStandDistanceKm: 2.0,
  nakkiLakeDistanceKm: 2.6,
  tagline:
    "Breathe the pine-scented air of the Aravallis. Dam-facing lawns, handcrafted suites, and quiet luxury where nature takes the lead.",
  taglineHi:
    "अरावली की देवदार-सुगंधित हवा में सांस लें। बांध के सामने हरे-भरे लॉन, हस्तनिर्मित सुइट्स और शांत विलासिता।",
  coordinates: {
    lat: 24.5926,
    lng: 72.7156,
  },
  googleReviewUrl: "https://www.google.com/search?q=Hotel+Toppers+Corner+Mount+Abu+reviews",
};

export const ADD_ONS = [
  {
    id: "bonfire-night",
    name: "Private Bonfire & Acoustic Evening",
    nameHi: "निजी बोनफायर और लाइव संगीत शाम",
    description: "Dedicated lawn bonfire setup with warm Rajasthani starters & acoustic ambiance.",
    price: 1200,
    perNight: false,
  },
  {
    id: "candlelight-dinner",
    name: "Nimantran Candlelight Lawn Dinner (For 2)",
    nameHi: "निमंत्रण कैंडललाइट लॉन डिनर (2 लोगों के लिए)",
    description: "3-course authentic Mewari & Rajasthani thali or multi-cuisine dinner on the dam-facing lawn.",
    price: 1800,
    perNight: false,
  },
  {
    id: "bus-pickup",
    name: "Mount Abu Bus Stand / Abu Road Pickup",
    nameHi: "बस स्टैंड / आबू रोड पिकअप",
    description: "Private cab transfer from Mount Abu Central Bus Stand (2.0 km) or Abu Road station.",
    price: 600,
    perNight: false,
  },
  {
    id: "skydiving-package",
    name: "Mount Abu Skydiving Assistance & Transfer",
    nameHi: "माउंट आबू स्काईडाइविंग सहायता और ट्रांसफर",
    description: "Priority slot coordination & drop/pickup for the nearby Mount Abu skydiving zone.",
    price: 2500,
    perNight: false,
  },
];

export const NIMANTRAN_MENU = [
  {
    category: "Mewari & Rajasthani Heritage",
    items: [
      { name: "Dal Baati Churma (Ghee-laden)", price: 420, veg: true, popular: true, desc: "Traditional baked baatis, panchmel dal, and rich almond-cardamom churma." },
      { name: "Gatte Ki Sabzi (Mewari Style)", price: 340, veg: true, popular: true, desc: "Gram-flour dumplings simmered in spiced curd gravy." },
      { name: "Ker Sangri", price: 380, veg: true, popular: false, desc: "Authentic desert berries & beans tossed with dry mango & Rajasthani spices." },
      { name: "Laal Maas (Slow-Cooked)", price: 560, veg: false, popular: true, desc: "Fiery Mathania chilli mutton curry slow-cooked in earthen pots." },
      { name: "Bajra Roti & Lehsun Chutney", price: 140, veg: true, popular: false, desc: "Hand-patted millet flatbread with fiery garlic chutney & white butter." },
    ],
  },
  {
    category: "Lawn Grills & Starters",
    items: [
      { name: "Paneer Tikka Angara", price: 320, veg: true, popular: true, desc: "Charcoal-grilled cottage cheese marinated in hung curd & smoked spices." },
      { name: "Crispy Corn & Pepper", price: 260, veg: true, popular: false, desc: "Golden kernels tossed with bell peppers, spring onion & crushed black pepper." },
      { name: "Tandoori Chicken Half / Full", price: 450, veg: false, popular: true, desc: "Classic clay-oven roasted chicken served with mint chutney." },
    ],
  },
  {
    category: "North Indian & Comfort Mains",
    items: [
      { name: "Dal Makhani Toppers Special", price: 340, veg: true, popular: true, desc: "24-hour slow-simmered black lentils finished with cream and butter." },
      { name: "Paneer Lababdar", price: 360, veg: true, popular: false, desc: "Rich tomato-cashew gravy with soft paneer cubes." },
      { name: "Nimantran Royal Veg Thali", price: 499, veg: true, popular: true, desc: "2 Mewari sabzis, dal, pulao, 3 rotis, raita, papad, salad & gulab jamun." },
    ],
  },
  {
    category: "Beverages & Desserts",
    items: [
      { name: "Kesar Pista Lassi", price: 140, veg: true, popular: true, desc: "Churned thick curd topped with saffron strands and pistachios." },
      { name: "Aravalli Masala Chai (Pot for 2)", price: 120, veg: true, popular: true, desc: "Fresh ginger, cardamom & lemongrass tea brewed for chilly evenings." },
      { name: "Hot Gulab Jamun with Rabri", price: 180, veg: true, popular: false, desc: "Warm khoya dumplings served over chilled saffron rabri." },
    ],
  },
];

export const ATTRACTIONS = [
  {
    name: "Hotel Toppers Corner (Your Sanctuary)",
    distance: "0 km",
    driveTime: "Base",
    lat: 24.5926,
    lng: 72.7156,
    category: "Resort",
    description: "Opposite St. Mary's School — dam-facing 1.2 acre lawns, quiet pine breeze.",
  },
  {
    name: "Nakki Lake",
    distance: "2.6 km",
    driveTime: "6 mins",
    lat: 24.5964,
    lng: 72.7073,
    category: "Lake & Boating",
    description: "Iconic sacred hill-station lake surrounded by Aravalli rocks, boating & lakeside cafes.",
  },
  {
    name: "Mount Abu Central Bus Stand",
    distance: "2.0 km",
    driveTime: "5 mins",
    lat: 24.5945,
    lng: 72.7112,
    category: "Transit",
    description: "Main transit hub for buses and taxis arriving from Abu Road.",
  },
  {
    name: "Dilwara Jain Temples",
    distance: "4.2 km",
    driveTime: "10 mins",
    lat: 24.6094,
    lng: 72.7229,
    category: "Heritage",
    description: "11th–13th century marble architecture renowned across the world for intricate carvings.",
  },
  {
    name: "Sunset Point",
    distance: "3.8 km",
    driveTime: "10 mins",
    lat: 24.5877,
    lng: 72.6952,
    category: "Viewpoint",
    description: "Panoramic golden-hour sunset views over the Aravalli valley.",
  },
  {
    name: "Guru Shikhar Peak",
    distance: "15.5 km",
    driveTime: "30 mins",
    lat: 24.6499,
    lng: 72.7758,
    category: "Trekking & Peak",
    description: "Highest peak of the Aravalli Range (1,722m) with sweeping mountain vistas.",
  },
  {
    name: "Achalgarh Fort & Skydiving Zone",
    distance: "9.5 km",
    driveTime: "18 mins",
    lat: 24.6186,
    lng: 72.7575,
    category: "Adventure",
    description: "Historic Mewar fort and nearby Mount Abu skydiving adventure dropzone.",
  },
];

export const REAL_FAQS = [
  {
    q: "Where is Hotel Toppers Corner located in Mount Abu?",
    a: "Hotel Toppers Corner is located opposite St. Mary's School, Mount Abu, Rajasthan 307501. It is approximately 2.0 km from Mount Abu Central Bus Stand and 2.6 km from Nakki Lake.",
  },
  {
    q: "Is Hotel Toppers Corner pet-friendly?",
    a: "Yes! We are proud to be one of Mount Abu's leading pet-friendly resorts. We welcome pets across our open 1.2-acre garden lawns and designated ground-floor garden rooms. Pet in property will be charged ₹800/day extra.",
  },
  {
    q: "What are the standard check-in and check-out times?",
    a: "Standard check-in begins at 12:00 PM and check-out is at 10:00 AM. Early arrivals and late departures can be coordinated with the front desk based on room availability.",
  },
  {
    q: "How can I reserve a room directly for the best tariff?",
    a: "Direct bookings receive our guaranteed best rates and special inclusions (use code DIRECT10 for 10% off!). You can book directly using our website booking engine or call our front desk at +91 9928400300 or +91 7300304473.",
  },
  {
    q: "Is breakfast included in the room tariff?",
    a: "Yes, complimentary breakfast is included in all rooms. Our Static Caravan glamping experience includes both breakfast and dinner.",
  },
  {
    q: "Do you host weddings, corporate retreats, and private lawn events?",
    a: "Yes! Our 1.2-acre dam-facing lush green lawn is ideal for destination weddings, sangeet nights, and corporate offsites with in-house Nimantran catering and acoustic bonfire evenings.",
  },
];

export const POLICIES = [
  { title: "Check-in & Check-out", detail: "Check-in: 12:00 PM | Check-out: 10:00 AM. Valid government photo ID (Aadhaar, Passport, Driving License) required for all adult guests at check-in." },
  { title: "Pet Policy", detail: "Pets are warmly welcomed on our open lawns and designated garden rooms at ₹800 per pet per day. Guests are requested to keep pets leashed in dining areas." },
  { title: "Cancellation & Modification", detail: "Free cancellation up to 72 hours before check-in for direct website bookings. Cancellations within 72 hours incur a 1-night retention charge." },
  { title: "Extra Bed & Child Policy", detail: "Children below 5 years stay complimentary sharing existing bedding. Extra bed is available at ₹750/night." },
  { title: "Quiet Hours & Bonfire", detail: "Live acoustic evenings & bonfire run till 10:00 PM to preserve the serene Aravalli mountain quietude." },
];
