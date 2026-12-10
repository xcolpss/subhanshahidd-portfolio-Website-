import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/footer";
import VideoTestimonialsCarousel from "@/components/v2/VideoTestimonialsCarousel";
import { getPublicPortfolioData } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Video Testimonials",
  alternates: { canonical: "/video-testimonials" },
};

export default async function VideoTestimonialsPage() {
  const data = await getPublicPortfolioData();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar brandMark={data.profile.brand_mark} cvUrl={data.profile.cv_url} />
      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-cobalt hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Studio
          </Link>
        </div>
        <VideoTestimonialsCarousel
          videoTestimonials={data.videoTestimonials}
          showAllLink={false}
        />
      </main>
      <Footer profile={data.profile} />
    </div>
  );
}
