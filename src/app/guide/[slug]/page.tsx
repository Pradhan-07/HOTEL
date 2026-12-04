import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function GuideDetailPage({ params }: { params: { slug: string } }) {
  const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
  if (!post) return notFound();

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <Link href="/guide" className="text-xs font-semibold text-gold-600 hover:underline">
        ← Back to Travel Guide
      </Link>
      <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest-900 mt-4">
        {post.title}
      </h1>
      <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden my-8 border border-forest-900/10">
        <Image src={post.coverImage} alt={post.title} fill className="object-cover" sizes="100vw" />
      </div>
      <div className="prose prose-stone max-w-none whitespace-pre-line text-charcoal/85 leading-relaxed">
        {post.content}
      </div>
      <div className="mt-12 p-6 rounded-2xl bg-forest-900 text-cream-50 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="font-serif text-xl font-semibold">Planning your Mount Abu trip?</p>
          <p className="text-xs text-cream-300">Book direct with code DIRECT10 for 10% off.</p>
        </div>
        <Link
          href="/book"
          className="px-6 py-2.5 rounded-full bg-gold-500 text-forest-900 font-semibold text-sm shrink-0"
        >
          Check Room Availability
        </Link>
      </div>
    </article>
  );
}
