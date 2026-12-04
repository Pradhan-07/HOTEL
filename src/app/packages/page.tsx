import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Check, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Stay & Event Packages",
  description:
    "Weekend stay, family package, honeymoon stay, corporate retreat and 1.2 acre lawn wedding packages at Hotel Toppers Corner, Mount Abu.",
};

export default async function PackagesPage() {
  const packages = await prisma.package.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-charcoal">
          Stay and event packages
        </h1>
        <p className="text-sm sm:text-base text-muted mt-2 max-w-2xl">
          Packages managed directly by our front desk for weekend stays, families, couples,
          corporate groups and weddings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packages.map((pkg) => {
          const inclusions = JSON.parse(pkg.inclusionsJson) as string[];
          const isEvent = pkg.slug.includes("wedding") || pkg.slug.includes("corporate");
          return (
            <div
              key={pkg.id}
              className="bg-white rounded-lg overflow-hidden border border-cream-300 shadow-sm flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-cream-200">
                <Image
                  src={pkg.image}
                  alt={pkg.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs font-semibold text-maroon-700">{pkg.subtitle}</p>
                <h2 className="font-serif text-xl font-semibold text-charcoal mt-1">{pkg.title}</h2>
                <p className="text-sm text-charcoal/80 mt-2 flex-1">{pkg.description}</p>

                <ul className="mt-4 space-y-1.5 text-xs text-charcoal/85 border-t border-cream-200 pt-3">
                  {inclusions.map((inc) => (
                    <li key={inc} className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-maroon-700 shrink-0" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 pt-4 border-t border-cream-300 flex items-center justify-between gap-2">
                  <span className="font-serif font-bold text-charcoal text-base">
                    {pkg.priceLabel}
                  </span>
                  <Link
                    href={isEvent ? "/weddings" : "/book"}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-maroon-700 text-white text-xs font-semibold hover:bg-maroon-800 transition-colors"
                  >
                    {isEvent ? "Enquire" : "Book Now"} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
