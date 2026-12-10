import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Manrope, IBM_Plex_Mono } from "next/font/google";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-condensed",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://subhanshahidd.vercel.app"),
  title: {
    default:
      "Subhan Shahid Creative Studio — Long-Form Video Editor, 3D/CGI & VFX Production Partner",
    template: "%s — Subhan Shahid Creative Studio",
  },
  description:
    "Your reliable long-term creative production partner since 2016. Long-form YouTube video editing, ongoing channel production, 3D/CGI, Unreal Engine VFX, YouTube thumbnails, and graphic design for creators, agencies, and businesses worldwide.",
  keywords: [
    "freelance video editor",
    "long-form video editor",
    "YouTube video editor",
    "video production partner",
    "3D artist",
    "CGI artist",
    "VFX artist",
    "Unreal Engine artist",
    "graphic designer",
    "creative production studio",
  ],
  icons: { icon: "/images/branding/LOGO.png" },
  openGraph: {
    type: "website",
    title:
      "Subhan Shahid Creative Studio — Reliable Long-Term Creative Production Partner",
    description:
      "Long-form video editing, ongoing YouTube channel support, 3D/CGI, Unreal Engine VFX, thumbnails, and graphic design for international creators, agencies, and brands.",
    siteName: "Subhan Shahid Creative Studio",
    images: ["/images/portraits/Original high-resolution professional portrait.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Subhan Shahid Creative Studio — Video Editing, 3D/CGI & VFX Partner",
    description:
      "Long-form video editing, recurring YouTube production, 3D/CGI, Unreal Engine VFX & graphic design since 2016.",
    images: ["/images/portraits/Original high-resolution professional portrait.png"],
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: "Subhan Shahid",
      jobTitle: "Video Editor, 3D/CGI & VFX Director",
      url: "https://subhanshahidd.vercel.app",
      email: "mailto:rajasubhanahmed@gmail.com",
      sameAs: [
        "https://www.upwork.com/freelancers/subhanshahid",
        "https://www.instagram.com/subhanshahidd",
      ],
      knowsAbout: [
        "Long-Form Video Editing",
        "YouTube Video Editing",
        "3D CGI",
        "Unreal Engine",
        "VFX Compositing",
        "Graphic Design",
        "Photoshop",
        "YouTube Thumbnails",
      ],
    },
    {
      "@type": "ProfessionalService",
      name: "Subhan Shahid Creative Studio",
      url: "https://subhanshahidd.vercel.app",
      description:
        "Independent creative production studio offering long-form video editing, ongoing weekly and monthly channel support, 3D/CGI, Unreal Engine VFX, thumbnails, and graphic design worldwide.",
      areaServed: ["US", "GB", "CA", "AE", "Worldwide"],
      foundingDate: "2016",
      email: "rajasubhanahmed@gmail.com",
    },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111820",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${manrope.variable} ${plexMono.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://www.youtube-nocookie.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://i.ytimg.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body className="min-h-screen bg-offwhite text-charcoal font-sans antialiased paper-texture">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-signal focus:px-4 focus:py-2 focus:font-condensed focus:text-sm focus:font-bold focus:uppercase focus:text-charcoal"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
