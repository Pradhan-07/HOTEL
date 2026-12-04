import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Playfair_Display, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { TopTickerBar } from "@/components/TopTickerBar";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSiteContentMap } from "@/lib/site-content";

const AraviWidget = dynamic(
  () => import("@/components/AraviWidget").then((m) => m.AraviWidget),
  { ssr: false }
);

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Hotel Toppers Corner, Mount Abu | Garden Resort Opposite St. Mary's School",
    template: "%s | Hotel Toppers Corner, Mount Abu",
  },
  description:
    "Garden hotel opposite St. Mary's School, Mount Abu, 2.6 km from Nakki Lake. Air-conditioned rooms, a 1.2 acre lawn, pet-friendly stays and Rajasthani food at Nimantran.",
  keywords: [
    "hotel in Mount Abu",
    "pet friendly resort Mount Abu",
    "wedding venue Mount Abu",
    "Hotel Toppers Corner Mount Abu",
    "tree house Mount Abu",
  ],
  openGraph: {
    title: "Hotel Toppers Corner, Mount Abu",
    description:
      "Garden hotel opposite St. Mary's School, 2.6 km from Nakki Lake. Air-conditioned rooms, a 1.2 acre lawn and Rajasthani food at Nimantran.",
    type: "website",
    locale: "en_IN",
    siteName: "Hotel Toppers Corner",
    images: ["/images/hero-lawn-1.webp"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { settings } = await getSiteContentMap();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["Hotel", "LodgingBusiness"],
    name: settings.hotelName,
    description:
      "Garden hotel opposite St. Mary's School, Mount Abu featuring a 1.2 acre lawn, pet-friendly rooms, Nimantran restaurant and evening acoustic music.",
    telephone: [settings.phone1, settings.phone2],
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Opposite St. Mary's School",
      addressLocality: "Mount Abu",
      addressRegion: "Rajasthan",
      postalCode: "307501",
      addressCountry: "IN",
    },
    checkinTime: "12:00",
    checkoutTime: "10:00",
    petsAllowed: true,
    priceRange: "₹3,150 - ₹9,999",
  };

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased bg-cream-100 text-charcoal min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>
          <TopTickerBar settings={settings} />
          <Navbar />
          <main className="flex-1 overflow-x-hidden">{children}</main>
          <Footer settings={settings} />
          <AraviWidget phone={settings.phone1} whatsapp={settings.whatsapp} />
        </Providers>
      </body>
    </html>
  );
}
