import { prisma } from "@/lib/prisma";
import { DiningClient } from "@/components/DiningClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dining at Nimantran",
  description: "Mewari, Rajasthani and North Indian menu at Nimantran, Hotel Toppers Corner Mount Abu.",
};

export default async function DiningPage() {
  const items = await prisma.menuItem.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });

  return <DiningClient items={items} />;
}
