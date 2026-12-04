import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Mount Abu Travel Guide",
  description:
    "Curated travel stories, things to do in Mount Abu, pet-friendly tips, and destination wedding planning at Hotel Toppers Corner.",
};

export default async function GuidePage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-gold-600">
          Mount Abu Travel Stories
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900 mt-2">
          Aravalli Travel Guide
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/guide/${post.slug}`}
            className="group bg-white rounded-2xl overflow-hidden border border-forest-900/10 shadow-sm hover:shadow-xl transition flex flex-col"
          >
            <div className="relative h-52 bg-forest-100">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover group-hover:scale-105 transition duration-500"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="font-serif text-xl font-semibold text-forest-900 group-hover:text-gold-600 transition">
                  {post.title}
                </h2>
                <p className="text-sm text-charcoal/75 mt-2 line-clamp-3">{post.excerpt}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-forest-800">
                Read Guide <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
