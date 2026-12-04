import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { RoomDetailClient } from "@/components/RoomDetailClient";

export const dynamic = "force-dynamic";

export default async function RoomDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const room = await prisma.roomType.findUnique({
    where: { slug: params.slug },
    include: {
      reviews: { where: { status: "APPROVED" }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!room) return notFound();

  const others = await prisma.roomType.findMany({
    where: { id: { not: room.id } },
    take: 3,
    orderBy: { sortOrder: "asc" },
  });

  return (
    <RoomDetailClient
      room={{
        ...room,
        amenities: JSON.parse(room.amenitiesJson) as string[],
        images: JSON.parse(room.imagesJson) as string[],
      }}
      similarRooms={others.map((o) => ({
        slug: o.slug,
        name: o.name,
        basePrice: o.basePrice,
        images: JSON.parse(o.imagesJson) as string[],
      }))}
      reviews={room.reviews}
    />
  );
}
