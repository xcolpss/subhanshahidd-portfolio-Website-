import Image from "next/image";
import Link from "next/link";
import type { SiteProfile } from "@/lib/types";

export default function Footer({ profile }: { profile: SiteProfile }) {
  return (
    <footer className="border-t-2 border-signal bg-charcoal text-white">
      <div className="film-sprockets h-2.5 w-full opacity-60" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <div className="flex items-center gap-3">
              <Image
                src="/images/branding/LOGO.png"
                alt="Subhan Shahid SS Monogram"
                width={48}
                height={24}
                className="h-8 w-auto object-contain"
              />
              <div>
                <div className="font-display text-2xl tracking-wider text-white">
                  {profile.name.toUpperCase()}
                </div>
                <div className="font-condensed text-xs font-semibold uppercase tracking-[0.2em] text-signal">
                  CREATIVE STUDIO / EST. 2016
                </div>
              </div>
            </div>
            <p className="mt-3 max-w-md text-sm text-white/70">
              Your reliable long-term creative production partner — long-form video
              editing, ongoing YouTube channel support, 3D/CGI, Unreal Engine VFX,
              and graphic design worldwide.
            </p>
            <p className="mt-2 font-condensed text-xs font-semibold tracking-[0.12em] text-white/60">
              {profile.email} &bull; {profile.phone}
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 font-condensed text-xs font-bold uppercase tracking-[0.14em] text-white/80 md:col-span-6 md:justify-end">
            <a
              href={profile.upwork_url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-signal"
            >
              Upwork ↗
            </a>
            <a
              href={profile.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-signal"
            >
              Instagram ↗
            </a>
            <a
              href={profile.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-signal"
            >
              WhatsApp ↗
            </a>
            <a
              href={profile.cv_url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-signal"
            >
              CV PDF ↗
            </a>
            <Link href="/showcase" className="transition-colors hover:text-signal">
              Full Archive
            </Link>
            <Link href="/reviews" className="transition-colors hover:text-signal">
              All Reviews
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 font-condensed text-xs tracking-[0.12em] text-white/60 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>HERO FREQUENCY • 24 FPS</span>
            <Link
              href="/admin"
              prefetch={false}
              className="text-signal underline decoration-signal/40 underline-offset-4 transition-colors hover:text-white"
            >
              Studio CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
