import { prisma } from "@/lib/prisma";
import { GalleryClient } from "@/components/GalleryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Gallery",
  description: "Photos of Hotel Toppers Corner, Mount Abu rooms, 1.2 acre lawn and Nimantran dining.",
};

export default async function GalleryPage() {
  const items = await prisma.galleryItem.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return <GalleryClient items={items} />;
}
