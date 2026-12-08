export interface HeroStatItem {
  value: string;
  label: string;
}

export interface HomeSectionsContent {
  services_title: string;
  services_subtitle: string;
  services_banner_image_url: string;
  results_title: string;
  results_subtitle: string;
  results_banner_image_url: string;
  workshops_title: string;
  workshops_banner_image_url: string;
  reviews_title: string;
  faqs_title: string;
}

export interface SiteSettings {
  id: string | number;
  brand_name: string;
  logo_url: string;
  contact_email: string;
  contact_phone: string;
  instagram_url: string;
  youtube_url: string;
  facebook_url: string;
  whatsapp_number: string;
  whatsapp_default_message: string;
  whatsapp_service_message: string;
  whatsapp_workshop_message: string;
  show_service_prices: boolean;
  hero_stats: HeroStatItem[];
  hero_title: string;
  hero_title_size_desktop: number;
  hero_title_size_mobile: number;
  hero_subtitle: string;
  hero_primary_cta_text: string;
  hero_secondary_cta_text: string;
  hero_tertiary_cta_text: string;
  hero_image_url: string;
  home_sections_content: HomeSectionsContent;
  operational_address: string;
  about_us_content: string;
  privacy_policy_content: string;
  terms_content: string;
  refund_policy_content: string;
}

export interface SubServiceItem {
  title: string;
  detail: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  platforms: string[];
  price_label: string;
  image_url: string | null;
  sub_services: SubServiceItem[];
  is_highlight: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  type: string;
  price: number;
  image_url: string | null;
  access_link: string | null;
  display_order: number;
  is_active: boolean;
  countdown_enabled: boolean;
  countdown_target: string | null;
  countdown_show_days: boolean;
  countdown_show_hours: boolean;
  countdown_show_minutes: boolean;
  countdown_show_seconds: boolean;
  countdown_label: string;
  created_at: string;
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  amount_paid: number;
  payment_status: string;
  payment_reference: string | null;
  enrolled_at: string;
  courses?: Course | null;
}

export interface AdminEnrollmentRow {
  id: string;
  user_id: string;
  course_id: string;
  student_name: string;
  student_email: string;
  course_title: string;
  amount_paid: number;
  payment_reference: string | null;
  payment_status: string;
  enrolled_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role?: string;
}

export interface ResultItem {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface ReviewItem {
  id: string;
  reviewer_name: string;
  business_name: string | null;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}
