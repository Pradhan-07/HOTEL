import { prisma } from "@/lib/prisma";
import { getSiteContentMap } from "@/lib/site-content";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [roomTypes, site] = await Promise.all([
    prisma.roomType.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    getSiteContentMap(),
  ]);

  const rooms = roomTypes.map((r) => ({
    ...r,
    images: JSON.parse(r.imagesJson) as string[],
  }));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: site.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <HomeClient
        rooms={rooms}
        hero={site.hero}
        faqs={site.faqs}
        activities={site.activities}
        events={site.events}
        settings={site.settings}
      />
    </>
  );
}
