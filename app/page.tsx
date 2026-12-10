import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/footer";
import HeroSection from "@/components/v2/HeroSection";
import FilmStripDivider from "@/components/ui/FilmStripDivider";
import ShowreelTheater from "@/components/v2/ShowreelTheater";
import StudioPortfolioHub from "@/components/v2/StudioPortfolioHub";
import VideoTestimonialsCarousel from "@/components/v2/VideoTestimonialsCarousel";
import ReviewsRail from "@/components/v2/ReviewsRail";
import PartnershipSection from "@/components/v2/PartnershipSection";
import CollaboratorsSection from "@/components/v2/CollaboratorsSection";
import CameraToolkit from "@/components/v2/CameraToolkit";
import FaqSection from "@/components/v2/FaqSection";
import ContactCallSheet from "@/components/v2/ContactCallSheet";
import CameraFocusHud from "@/components/v2/CameraFocusHud";
import Reveal from "@/components/v2/Reveal";
import { getPublicPortfolioData } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const data = await getPublicPortfolioData();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar brandMark={data.profile.brand_mark} cvUrl={data.profile.cv_url} />
      <main id="main-content" className="flex-1">
        {/* 1. Hero — Positioning + Portrait + Verified Stats */}
        <HeroSection profile={data.profile} stats={data.stats} />

        {/* Animated 35mm Film-Strip Transition */}
        <FilmStripDivider />

        {/* 2. Featured Showreel */}
        <ShowreelTheater profile={data.profile} />

        {/* 3. What I Create (Commercial Services + Featured Productions) + 4. Selected Work */}
        <StudioPortfolioHub
          categories={data.categories}
          projects={data.projects}
          services={data.services}
        />

        {/* 5. Video Testimonials + 6. Written Client Reviews */}
        <Reveal>
          <VideoTestimonialsCarousel videoTestimonials={data.videoTestimonials} />
        </Reveal>
        <Reveal>
          <ReviewsRail reviews={data.reviews} />
        </Reveal>

        {/* 7. Clients & Collaborators (Immediately after Client Reviews) */}
        <Reveal>
          <CollaboratorsSection channels={data.channels} />
        </Reveal>

        {/* 8. Long-Term Partnerships ("More Than a One-Time Project") & About Subhan */}
        <Reveal>
          <PartnershipSection />
        </Reveal>

        {/* Compact Editorial Film-Strip Separator */}
        <FilmStripDivider compact />

        {/* 9. How I Work (6-Stage Process) & Creative Toolkit */}
        <Reveal>
          <CameraToolkit
            skills={data.skills}
            experience={data.experience}
            education={data.education}
            cvUrl={data.profile.cv_url}
          />
        </Reveal>

        {/* 10. Frequently Asked Questions */}
        <Reveal>
          <FaqSection />
        </Reveal>

        {/* 11. Start a Project / Qualified Project Inquiry */}
        <Reveal>
          <ContactCallSheet profile={data.profile} />
        </Reveal>
      </main>
      <CameraFocusHud />
      {/* 12. Footer */}
      <Footer profile={data.profile} />
    </div>
  );
}
