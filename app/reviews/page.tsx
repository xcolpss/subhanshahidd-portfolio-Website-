import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/footer";
import { getPublicPortfolioData } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Client Reviews",
  alternates: { canonical: "/reviews" },
};

export default async function ReviewsPage() {
  const data = await getPublicPortfolioData();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar brandMark={data.profile.brand_mark} cvUrl={data.profile.cv_url} />
      <main id="main-content" className="flex-1 py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-cobalt hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Studio
          </Link>

          <div className="mb-10 border-b border-rule-strong pb-6">
            <div className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-cobalt">
              Verified Client Archive • {data.reviews.length} Reviews
            </div>
            <h1 className="mt-2 font-display display-section font-bold text-ink">
              ALL CLIENT <span className="text-cobalt">REVIEWS.</span>
            </h1>
            <p className="mt-2 max-w-xl text-[15px] text-ink-muted">
              Every genuine written review from creators, brands, and production
              partners — preserved verbatim.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.reviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between border border-rule-strong bg-paper-card p-6"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-coral">
                      {"★".repeat(Math.round(review.rating))}{" "}
                      <span className="text-ink">{review.rating.toFixed(1)}</span>
                    </span>
                    <span className="border border-sage/35 bg-sage/10 px-2 py-0.5 text-[11px] font-medium text-sage">
                      {review.source}
                    </span>
                  </div>

                  {review.project_title && (
                    <h2 className="mb-2 font-display text-sm font-bold text-ink">
                      {review.project_title}
                    </h2>
                  )}

                  <blockquote className="text-sm leading-relaxed text-ink-muted">
                    &ldquo;{review.review_text}&rdquo;
                  </blockquote>

                  {review.endorsed && review.endorsed.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {review.endorsed.map((tag) => (
                        <span
                          key={tag}
                          className="border border-rule-strong bg-paper px-2 py-0.5 font-mono text-[11px] text-ink"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 border-t border-rule pt-4">
                  <div className="font-display text-sm font-bold text-ink">
                    {review.client_name}
                  </div>
                  <div className="font-mono text-xs text-ink-muted">
                    {review.client_role || review.source}
                    {review.date_range ? ` • ${review.date_range}` : ""}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer profile={data.profile} />
    </div>
  );
}
