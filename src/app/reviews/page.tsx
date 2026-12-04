"use client";

import React, { useState, useEffect } from "react";
import { Star, ExternalLink, CheckCircle2 } from "lucide-react";
import { HOTEL_INFO } from "@/lib/hotel-data";
import { useApp } from "@/components/Providers";

interface ReviewItem {
  id: string;
  guestName: string;
  location: string;
  source: string;
  rating: number;
  comment: string;
}

export default function ReviewsPage() {
  const { showToast } = useApp();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [guestName, setGuestName] = useState("");
  const [location, setLocation] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => {
        if (d.reviews) setReviews(d.reviews);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guestName, location, rating, comment }),
    });
    if (res.ok) {
      setSubmitted(true);
      showToast("Thank you! Your review has been submitted for moderation.");
    } else {
      showToast("Please write at least 10 characters in your review.", "error");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold-600">
            Guest Reflections
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest-900 mt-2">
            Verified Guest Reviews
          </h1>
        </div>
        <a
          href={HOTEL_INFO.googleReviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-forest-800 text-cream-50 text-sm font-semibold hover:bg-forest-700 transition"
        >
          Review Us on Google <ExternalLink className="w-4 h-4 text-gold-400" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white p-7 rounded-2xl border border-forest-900/10 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex gap-1 text-gold-500 mb-4">
                {Array.from({ length: rev.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-gold-500" />
                ))}
              </div>
              <p className="text-sm text-charcoal/85 leading-relaxed italic">
                &ldquo;{rev.comment}&rdquo;
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-forest-900/10">
              <p className="font-semibold text-forest-900 text-sm">{rev.guestName}</p>
              <p className="text-xs text-charcoal/60">
                {rev.source} • {rev.location}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Write a Review */}
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl border border-forest-900/10 shadow-sm">
        <h2 className="font-serif text-2xl font-semibold text-forest-900 mb-2">
          Share Your Stay Experience
        </h2>
        <p className="text-xs text-charcoal/65 mb-5">
          All guest submissions are reviewed by our team before publishing.
        </p>

        {submitted ? (
          <div className="p-6 rounded-xl bg-forest-50 text-forest-900 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
            <p className="font-semibold">Review submitted for moderation!</p>
            <p className="text-xs">
              Managers can approve it immediately in Admin → Marketing &amp; Content.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Your Name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
              />
              <input
                required
                placeholder="City (e.g. Ahmedabad)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-forest-900">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating ? "fill-gold-500 text-gold-500" : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              required
              rows={3}
              placeholder="Tell fellow Mount Abu travelers about the lawns, food, or rooms..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 text-sm"
            />

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-forest-800 text-cream-50 text-sm font-semibold hover:bg-forest-700 transition"
            >
              Submit Review
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
