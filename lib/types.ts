export type PublishStatus = "published" | "draft";
export type AspectRatio = "16:9" | "9:16" | "4:5" | "1:1";
export type MediaType = "video" | "image";

export interface SiteProfile {
  name: string;
  brand_mark: string;
  role_primary: string;
  role_secondary: string;
  availability_badge: string;
  bio: string;
  director_note: string;
  hero_image_url: string;
  intro_reel_youtube_id: string;
  intro_reel_title: string;
  intro_reel_subtitle: string;
  cv_url: string;
  email: string;
  phone: string;
  location: string;
  upwork_url: string;
  instagram_url: string;
  whatsapp_url: string;
}

export interface StatItem {
  id: string;
  label: string;
  value: string;
  note?: string;
  display_order: number;
}

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  description?: string;
  display_order: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string; // matches CategoryItem.name
  media_type: MediaType;
  aspect_ratio: AspectRatio;
  thumbnail_url: string;
  youtube_id?: string | null;
  source_url?: string | null;
  live_url?: string | null;
  client_name?: string | null;
  role?: string | null;
  description?: string | null;
  featured: boolean;
  status: PublishStatus;
  display_order: number;
  created_at: string;
}

export interface ServiceItem {
  id: string;
  number_label: string;
  title: string;
  description: string;
  category_slug: string;
  deliverables: string[];
  display_order: number;
  status: PublishStatus;
}

export interface ExperienceItem {
  id: string;
  kind: "experience" | "education";
  period: string;
  title: string;
  organization: string;
  summary?: string;
  display_order: number;
  status: PublishStatus;
}

export interface SkillItem {
  id: string;
  name: string;
  discipline: string;
  icon_url?: string;
  accent_color?: string;
  display_order: number;
  status: PublishStatus;
}

export interface ReviewItem {
  id: string;
  client_name: string;
  client_role?: string;
  company?: string;
  source: string;
  project_title?: string;
  rating: number;
  date_range?: string;
  review_text: string;
  budget?: string;
  rate?: string;
  hours?: string;
  contract_type?: "Fixed price" | "Hourly";
  endorsed?: string[];
  verified: boolean;
  featured: boolean;
  status: PublishStatus;
  display_order: number;
  internal_note?: string;
  created_at: string;
}

export interface VideoTestimonialItem {
  id: string;
  client_name: string;
  client_role?: string;
  company?: string;
  youtube_id: string;
  aspect_ratio: "9:16" | "16:9";
  thumbnail_url?: string | null;
  status: PublishStatus;
  display_order: number;
  created_at: string;
}

export interface ChannelItem {
  id: string;
  name: string;
  handle: string;
  platform: "YouTube" | "Instagram" | "TikTok" | "Brand" | string;
  url: string;
  avatar_url?: string | null;
  display_order: number;
  status: PublishStatus;
  created_at: string;
}

export interface InquiryItem {
  id: string;
  first_name: string;
  last_name?: string;
  email: string;
  phone?: string;
  company?: string;
  country?: string;
  service?: string;
  collaboration_type?: string;
  deliverables?: string;
  budget?: string;
  deadline?: string;
  reference_links?: string;
  message: string;
  status: "new" | "read" | "replied" | "archived";
  created_at: string;
}

export interface PortfolioDatabase {
  version: number;
  updated_at: string;
  profile: SiteProfile;
  stats: StatItem[];
  categories: CategoryItem[];
  projects: ProjectItem[];
  services: ServiceItem[];
  experience: ExperienceItem[];
  skills: SkillItem[];
  reviews: ReviewItem[];
  video_testimonials: VideoTestimonialItem[];
  channels: ChannelItem[];
  inquiries: InquiryItem[];
}
