import {
  FALLBACK_COURSE_IMAGE,
  FALLBACK_RESULT_IMAGE,
  FALLBACK_SERVICE_IMAGE,
  normalizeCourse,
  normalizeFaq,
  normalizeHeroStats,
  normalizeHomeSectionsContent,
  normalizePositiveInt,
  normalizeResult,
  normalizeReview,
  normalizeService,
} from "@/lib/normalizers";
import {
  AdminEnrollmentRow,
  Course,
  Enrollment,
  FaqItem,
  HeroStatItem,
  HomeSectionsContent,
  ResultItem,
  ReviewItem,
  Service,
  SiteSettings,
  UserProfile,
} from "@/types/database";
import { createAdminClient, isAdminClientConfigured } from "@/utils/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/server";
import {
  createClient as createSupabaseClient,
  type SupabaseClient,
} from "@supabase/supabase-js";
import { cacheTag } from "next/cache";
import { cache } from "react";

export {
  FALLBACK_COURSE_IMAGE,
  FALLBACK_RESULT_IMAGE,
  FALLBACK_SERVICE_IMAGE,
};

export const DEFAULT_HERO_STATS: HeroStatItem[] = [
  { value: "6+", label: "Marketplaces" },
  { value: "100%", label: "Dedicated Support" },
  { value: "End-to-End", label: "Growth" },
  { value: "Live", label: "Seller Workshops" },
];

export const DEFAULT_HOME_SECTIONS_CONTENT: HomeSectionsContent = {
  services_title: "Our Services",
  services_subtitle: "Click any service to explore included deliverables.",
  services_banner_image_url: "",
  results_title: "Our Results",
  results_subtitle: "Verified marketplace outcomes delivered for Indian brands.",
  results_banner_image_url: "",
  workshops_title: "Featured Workshops",
  workshops_banner_image_url: "",
  reviews_title: "Customer Reviews & Ratings",
  faqs_title: "Frequently Asked Questions",
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  brand_name: "Kivanto",
  logo_url: "",
  contact_email: "hii@kivanto.in",
  contact_phone: "+91 85869 50386",
  instagram_url: "https://instagram.com/kivanto",
  youtube_url: "https://youtube.com/@kivanto",
  facebook_url: "https://facebook.com/kivanto",
  whatsapp_number: "918586950386",
  whatsapp_default_message:
    "Hi Kivanto! I would like to learn more about your e-commerce services and workshops.",
  whatsapp_service_message:
    "Hi Kivanto! I would like to enquire about your service: {service}.",
  whatsapp_workshop_message:
    'Hi Kivanto! I want to enroll in "{workshop}" (₹{price}). Please share payment details.',
  show_service_prices: false,
  hero_stats: DEFAULT_HERO_STATS,
  hero_title: "Scale Your E-Commerce Brand Across India",
  hero_title_size_desktop: 56,
  hero_title_size_mobile: 34,
  hero_subtitle: "Marketplace management services & practical seller workshops.",
  hero_primary_cta_text: "Explore Services",
  hero_secondary_cta_text: "Browse Workshops",
  hero_tertiary_cta_text: "Our Results",
  hero_image_url:
    "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1400&q=85",
  home_sections_content: DEFAULT_HOME_SECTIONS_CONTENT,
  operational_address:
    "Kivanto E-Commerce Services, Sector 62, Noida, Uttar Pradesh - 201309, India",
  about_us_content:
    "Kivanto is an Indian e-commerce growth services and seller education platform helping D2C brands, manufacturers, and marketplace sellers launch and scale profitably.\n\nOur team provides end-to-end onboarding, catalog SEO, A+ storefront design, performance advertising, and settlement reconciliation across Amazon, Flipkart, Meesho, Shopsy, Myntra, and Nykaa.\n\nAlongside managed agency services, we host practitioner-led live workshops and cohorts so founders and in-house catalog teams can master marketplace operations firsthand.",
  privacy_policy_content:
    "Effective Date: December 2026\n\nKivanto respects your privacy and is committed to protecting the personal information you share with us.\n\n1. Information We Collect\nWhen you create an account, enroll in a workshop, or contact us, we collect your full name, email address, phone number, and enrollment transaction references.\n\n2. How We Use Information\nWe use your information to deliver workshop access, provide customer support, send enrollment confirmations, and improve our e-commerce services.\n\n3. Payment Security\nAll online payments are processed securely through Razorpay. Kivanto does not store your credit/debit card, UPI PIN, or net-banking credentials.\n\n4. Data Sharing & Protection\nWe do not sell or rent your personal data to third parties. Data is stored securely using encrypted authentication and database controls.\n\n5. Contact Us\nFor privacy questions or data deletion requests, please reach us at hii@kivanto.in.",
  terms_content:
    "Effective Date: December 2026\n\nBy accessing or purchasing services and workshops on Kivanto, you agree to the following Terms & Conditions:\n\n1. Services & Workshops\nAll managed marketplace services are governed by mutually agreed project scopes. Live workshops and digital courses grant single-user access to the enrolled participant.\n\n2. User Accounts\nYou are responsible for maintaining the confidentiality of your login credentials and ensuring your contact details remain accurate.\n\n3. Pricing & Payments\nAll workshop and course prices are listed in Indian Rupees (INR) and are payable via Razorpay or approved payment methods prior to access activation.\n\n4. Intellectual Property\nAll workshop recordings, SOPs, templates, and training materials remain the intellectual property of Kivanto and may not be redistributed or resold.\n\n5. Governing Law\nThese terms are governed by the laws of India, with jurisdiction in Uttar Pradesh, India.",
  refund_policy_content:
    "Effective Date: December 2026\n\nAt Kivanto, we aim to provide transparent, high-value workshops and marketplace services.\n\n1. Live Workshops & Digital Courses\nBecause workshop seats are limited and digital access links are provisioned immediately upon successful payment, workshop and course enrollments are generally non-refundable once accessed.\n\n2. Rescheduling & Batch Transfers\nIf you are unable to attend a live weekend workshop, please contact us at least 24 hours before the session start time to transfer your seat to the next upcoming batch at no additional cost.\n\n3. Duplicate Payments & Technical Errors\nIn the event of a duplicate payment or failed enrollment after debit, please email your Razorpay payment ID to our support team. Verified duplicate charges are refunded to the original payment method within 5–7 business days.\n\n4. Managed E-Commerce Services\nCancellation or refund terms for custom agency retainers follow the milestone schedule agreed upon during onboarding.",
};

export const PREVIEW_RESULTS: ResultItem[] = [
  {
    id: "preview-result-1",
    title: "3.4x Revenue Growth in 90 Days",
    description:
      "Scaled a Jaipur home-decor brand from 15 to 110+ daily orders across Amazon and Flipkart.",
    image_url:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80",
    display_order: 1,
    is_active: true,
    created_at: "",
  },
  {
    id: "preview-result-2",
    title: "42% Lower Ad ACOS Across Catalog",
    description:
      "Rebuilt Sponsored Product bids and negative keyword lists for a D2C skincare label.",
    image_url:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80",
    display_order: 2,
    is_active: true,
    created_at: "",
  },
  {
    id: "preview-result-3",
    title: "₹2.8L Recovered in Claims & Payouts",
    description:
      "Completed SPF and weight-slab reconciliation across 6 months of marketplace settlements.",
    image_url:
      "https://images.unsplash.com/photo-1556742111-a301076d9d18?auto=format&fit=crop&w=1000&q=80",
    display_order: 3,
    is_active: true,
    created_at: "",
  },
];

export const PREVIEW_REVIEWS: ReviewItem[] = [
  {
    id: "preview-review-1",
    reviewer_name: "Rohan Mehta",
    business_name: "KalaCraft Home Decor",
    rating: 5,
    comment:
      "Kivanto handled our Amazon Brand Registry and A+ listings seamlessly. Our conversion rate doubled within six weeks.",
    is_approved: true,
    created_at: "2026-11-28T10:00:00Z",
  },
  {
    id: "preview-review-2",
    reviewer_name: "Ananya Iyer",
    business_name: "VedaBotanics Skincare",
    rating: 5,
    comment:
      "Their ads team cut our wasted ACOS in half before the festive sale. Weekly reporting is crisp and transparent.",
    is_approved: true,
    created_at: "2026-11-20T10:00:00Z",
  },
  {
    id: "preview-review-3",
    reviewer_name: "Vikramaditya Singh",
    business_name: "UrbanStep Footwear",
    rating: 5,
    comment:
      "The Flipkart & Meesho onboarding bootcamp gave our in-house team an exact SOP we still use every day.",
    is_approved: true,
    created_at: "2026-11-12T10:00:00Z",
  },
  {
    id: "preview-review-4",
    reviewer_name: "Priya Nair",
    business_name: "NutriHarvest Foods",
    rating: 4,
    comment:
      "Recovered over ₹85,000 in pending SPF and weight-slab claims we did not even know were stuck.",
    is_approved: true,
    created_at: "2026-11-05T10:00:00Z",
  },
];

export const PREVIEW_FAQS: FaqItem[] = [
  {
    id: "preview-faq-1",
    question: "Which Indian marketplaces does Kivanto support?",
    answer:
      "Amazon, Flipkart, Meesho, Shopsy, Myntra, and Nykaa—covering onboarding, catalog design, advertising, and claims reconciliation.",
    display_order: 1,
    is_active: true,
    created_at: "",
  },
  {
    id: "preview-faq-2",
    question: "Do I need an existing seller account before starting?",
    answer:
      "No. Our onboarding service handles GST verification, brand approval, GTIN exemption, and your initial SKU launch.",
    display_order: 2,
    is_active: true,
    created_at: "",
  },
  {
    id: "preview-faq-3",
    question: "How do workshops work after I enroll?",
    answer:
      "Once enrolled, you are redirected straight to your WhatsApp Class Group and can access the link anytime inside Enrolled Courses.",
    display_order: 3,
    is_active: true,
    created_at: "",
  },
  {
    id: "preview-faq-4",
    question: "Can I book a single service without a monthly retainer?",
    answer:
      "Yes. Onboarding, A+ content, and claims recovery are available as fixed-scope packages.",
    display_order: 4,
    is_active: true,
    created_at: "",
  },
];

export const PREVIEW_SERVICES: Service[] = [
  {
    id: "preview-1",
    title: "Marketplace Onboarding & Launch",
    description:
      "End-to-end GST, brand approval, and catalog launch across India's top marketplaces.",
    platforms: ["Amazon", "Flipkart", "Meesho", "Shopsy"],
    price_label: "Starts at ₹4,999",
    image_url:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80",
    sub_services: [
      {
        title: "Seller Account Registration",
        detail: "GSTIN verification, bank linkage, and pickup hub configuration.",
      },
      {
        title: "Brand Registry & GTIN Exemption",
        detail: "Trademark linking and barcode exemption approvals without delays.",
      },
      {
        title: "Initial 25-SKU Launch Setup",
        detail: "Keyword-indexed titles, category mapping, and shipping templates.",
      },
      {
        title: "Pre-Launch Quality Audit",
        detail: "Pricing, margin, and return-policy verification before going live.",
      },
    ],
    is_highlight: true,
    is_active: true,
    display_order: 1,
    created_at: "",
  },
  {
    id: "preview-2",
    title: "Full-Funnel Account Management",
    description:
      "Dedicated monthly growth covering SEO listings, Buy-Box health, and weekly reporting.",
    platforms: ["Amazon", "Flipkart", "Myntra", "Nykaa"],
    price_label: "₹14,999 / month",
    image_url:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    sub_services: [
      {
        title: "Daily Account Health Monitoring",
        detail: "Proactive resolution of policy flags, defect rates, and late dispatches.",
      },
      {
        title: "Catalog SEO & Conversion Refresh",
        detail: "Ongoing search-term updates and bullet-point optimization.",
      },
      {
        title: "Sale Event & Deal Nominations",
        detail: "Big Billion Days, Great Indian Festival, and Myntra EORS planning.",
      },
      {
        title: "Weekly Executive Growth Calls",
        detail: "Transparent GMV, net margin, and inventory replenishment reviews.",
      },
    ],
    is_highlight: true,
    is_active: true,
    display_order: 2,
    created_at: "",
  },
  {
    id: "preview-3",
    title: "Performance Ads & ROAS Scaling",
    description:
      "Data-backed Sponsored Ads and PLA campaigns engineered for profitable daily orders.",
    platforms: ["Amazon", "Flipkart", "Meesho", "Nykaa"],
    price_label: "₹7,999 / month",
    image_url:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    sub_services: [
      {
        title: "Campaign Architecture Setup",
        detail: "Granular exact, phrase, and category-targeting ad structures.",
      },
      {
        title: "Negative Keyword Harvesting",
        detail: "Weekly wasted-spend pruning to bring down blended ACOS.",
      },
      {
        title: "Competitor & Brand Defense",
        detail: "Sponsored Display and Brand Store traffic capture.",
      },
      {
        title: "Festive Peak Bid Pacing",
        detail: "Hourly budget scaling during high-intent Indian sale windows.",
      },
    ],
    is_highlight: true,
    is_active: true,
    display_order: 3,
    created_at: "",
  },
  {
    id: "preview-4",
    title: "A+ Content & Brand Storefront Design",
    description:
      "High-converting product infographics, comparison modules, and mobile-first brand stores.",
    platforms: ["Amazon", "Flipkart", "Myntra", "Nykaa"],
    price_label: "₹2,499 / ASIN",
    image_url:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80",
    sub_services: [
      {
        title: "7-Image Listing Gallery",
        detail: "Hero lifestyle shots, feature callouts, and dimension infographics.",
      },
      {
        title: "Enhanced A+ Content Modules",
        detail: "Rich visual storytelling and cross-sell comparison tables.",
      },
      {
        title: "Custom Marketplace Storefront",
        detail: "Multi-page branded storefront tailored for mobile shoppers.",
      },
      {
        title: "Conversion-Focused Copywriting",
        detail: "Clear value propositions written for Indian buyer intent.",
      },
    ],
    is_highlight: false,
    is_active: true,
    display_order: 4,
    created_at: "",
  },
  {
    id: "preview-5",
    title: "Account Reconciliation & Claims Recovery",
    description:
      "Recover lost payouts from damaged returns, wrong weight slabs, and SPF disputes.",
    platforms: ["Amazon", "Flipkart", "Meesho", "Shopsy"],
    price_label: "₹3,999 one-time",
    image_url:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
    sub_services: [
      {
        title: "SPF & SAFE-T Claim Filing",
        detail: "End-to-end evidence submission for damaged or swapped returns.",
      },
      {
        title: "Commission & Weight Slab Audits",
        detail: "Identify overcharged shipping fees and file retrospective disputes.",
      },
      {
        title: "Settlement Sheet Reconciliation",
        detail: "Order-level payout matching against bank deposits and GST reports.",
      },
      {
        title: "RTO Reduction Playbook",
        detail: "Packaging and pin-code insights to minimize courier returns.",
      },
    ],
    is_highlight: false,
    is_active: true,
    display_order: 5,
    created_at: "",
  },
  {
    id: "preview-6",
    title: "Multi-Channel Expansion & Catalog Sync",
    description:
      "Scale seamlessly from a single marketplace onto Myntra, Nykaa, and Shopsy.",
    platforms: ["Amazon", "Flipkart", "Myntra", "Nykaa", "Shopsy"],
    price_label: "Starts at ₹9,999",
    image_url:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
    sub_services: [
      {
        title: "Category Eligibility & Onboarding",
        detail: "Application prep, brand decks, and QC approvals for curated portals.",
      },
      {
        title: "Uniform SKU & Pricing Matrix",
        detail: "Channel-wise net margin modeling accounting for platform fees.",
      },
      {
        title: "Warehouse & Dispatch Readiness",
        detail: "FBA, FBF, and regional seller-flex inventory allocation setup.",
      },
      {
        title: "Cross-Platform Catalog Mapping",
        detail: "Standardized attributes and size charts across every portal.",
      },
    ],
    is_highlight: false,
    is_active: true,
    display_order: 6,
    created_at: "",
  },
];

export const PREVIEW_COURSES: Course[] = [
  {
    id: "preview-course-1",
    title: "Amazon & Flipkart 0-to-100 Orders Bootcamp",
    description:
      "A practical 2-day live workshop covering product validation, catalog SEO, and profitable ad launch.",
    type: "Live Workshop",
    price: 999,
    image_url:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
    access_link: "https://meet.google.com/kivanto-bootcamp",
    display_order: 1,
    is_active: true,
    countdown_enabled: false,
    countdown_target: null,
    countdown_show_days: true,
    countdown_show_hours: true,
    countdown_show_minutes: true,
    countdown_show_seconds: true,
    countdown_label: "left to start",
    created_at: "",
  },
  {
    id: "preview-course-2",
    title: "Marketplace Ads & ACOS Mastery Lab",
    description:
      "Deep-dive recorded modules on bidding structures, negative keyword harvesting, and festive scaling.",
    type: "Recorded Course",
    price: 1499,
    image_url:
      "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80",
    access_link: "https://learn.kivanto.in/ads-lab",
    display_order: 2,
    is_active: true,
    countdown_enabled: false,
    countdown_target: null,
    countdown_show_days: true,
    countdown_show_hours: true,
    countdown_show_minutes: true,
    countdown_show_seconds: true,
    countdown_label: "left to start",
    created_at: "",
  },
  {
    id: "preview-course-3",
    title: "Myntra & Nykaa Brand Scaling Cohort",
    description:
      "Master fashion & beauty cataloging, size-chart conversion, and marketplace lookbook optimization.",
    type: "Cohort",
    price: 2499,
    image_url:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
    access_link: "https://learn.kivanto.in/brand-cohort",
    display_order: 3,
    is_active: true,
    countdown_enabled: false,
    countdown_target: null,
    countdown_show_days: true,
    countdown_show_hours: true,
    countdown_show_minutes: true,
    countdown_show_seconds: true,
    countdown_label: "left to start",
    created_at: "",
  },
  {
    id: "preview-course-4",
    title: "Meesho & Shopsy Value-Commerce Playbook",
    description:
      "Zero-commission pricing math, catalog cloning defense, and RTO reduction workflows.",
    type: "Masterclass",
    price: 1299,
    image_url:
      "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=80",
    access_link: "https://learn.kivanto.in/value-commerce",
    display_order: 4,
    is_active: true,
    countdown_enabled: false,
    countdown_target: null,
    countdown_show_days: true,
    countdown_show_hours: true,
    countdown_show_minutes: true,
    countdown_show_seconds: true,
    countdown_label: "left to start",
    created_at: "",
  },
];

// Normalizers imported from @/lib/normalizers

export function mapSiteSettingsRow(row: Record<string, unknown>): SiteSettings {
  return {
    id:
      typeof row.id === "number" || typeof row.id === "string"
        ? row.id
        : DEFAULT_SITE_SETTINGS.id,
    brand_name:
      typeof row.brand_name === "string" && row.brand_name.trim()
        ? row.brand_name.trim()
        : DEFAULT_SITE_SETTINGS.brand_name,
    logo_url: typeof row.logo_url === "string" ? row.logo_url.trim() : "",
    contact_email:
      typeof row.contact_email === "string" && row.contact_email.trim()
        ? row.contact_email
        : DEFAULT_SITE_SETTINGS.contact_email,
    contact_phone:
      typeof row.contact_phone === "string" && row.contact_phone.trim()
        ? row.contact_phone
        : DEFAULT_SITE_SETTINGS.contact_phone,
    instagram_url:
      typeof row.instagram_url === "string" ? row.instagram_url.trim() : "",
    youtube_url:
      typeof row.youtube_url === "string" ? row.youtube_url.trim() : "",
    facebook_url:
      typeof row.facebook_url === "string" ? row.facebook_url.trim() : "",
    whatsapp_number:
      (
        (typeof row.whatsapp_number === "string"
          ? row.whatsapp_number
          : DEFAULT_SITE_SETTINGS.whatsapp_number) ||
        DEFAULT_SITE_SETTINGS.whatsapp_number
      ).replace(/[^0-9]/g, "") || DEFAULT_SITE_SETTINGS.whatsapp_number,
    whatsapp_default_message:
      typeof row.whatsapp_default_message === "string" &&
      row.whatsapp_default_message.trim()
        ? row.whatsapp_default_message.trim()
        : DEFAULT_SITE_SETTINGS.whatsapp_default_message,
    whatsapp_service_message:
      typeof row.whatsapp_service_message === "string" &&
      row.whatsapp_service_message.trim()
        ? row.whatsapp_service_message.trim()
        : DEFAULT_SITE_SETTINGS.whatsapp_service_message,
    whatsapp_workshop_message:
      typeof row.whatsapp_workshop_message === "string" &&
      row.whatsapp_workshop_message.trim()
        ? row.whatsapp_workshop_message.trim()
        : DEFAULT_SITE_SETTINGS.whatsapp_workshop_message,
    show_service_prices: Boolean(row.show_service_prices),
    hero_stats: (() => {
      const parsed = normalizeHeroStats(row.hero_stats);
      return parsed.length > 0 ? parsed : DEFAULT_HERO_STATS;
    })(),
    hero_title:
      typeof row.hero_title === "string" && row.hero_title.trim()
        ? row.hero_title.trim()
        : DEFAULT_SITE_SETTINGS.hero_title,
    hero_title_size_desktop: normalizePositiveInt(
      row.hero_title_size_desktop,
      DEFAULT_SITE_SETTINGS.hero_title_size_desktop,
      16,
      120
    ),
    hero_title_size_mobile: normalizePositiveInt(
      row.hero_title_size_mobile,
      DEFAULT_SITE_SETTINGS.hero_title_size_mobile,
      14,
      80
    ),
    hero_subtitle:
      typeof row.hero_subtitle === "string" && row.hero_subtitle.trim()
        ? row.hero_subtitle.trim()
        : DEFAULT_SITE_SETTINGS.hero_subtitle,
    hero_primary_cta_text:
      typeof row.hero_primary_cta_text === "string" &&
      row.hero_primary_cta_text.trim()
        ? row.hero_primary_cta_text.trim()
        : DEFAULT_SITE_SETTINGS.hero_primary_cta_text,
    hero_secondary_cta_text:
      typeof row.hero_secondary_cta_text === "string" &&
      row.hero_secondary_cta_text.trim()
        ? row.hero_secondary_cta_text.trim()
        : DEFAULT_SITE_SETTINGS.hero_secondary_cta_text,
    hero_tertiary_cta_text:
      typeof row.hero_tertiary_cta_text === "string" &&
      row.hero_tertiary_cta_text.trim()
        ? row.hero_tertiary_cta_text.trim()
        : DEFAULT_SITE_SETTINGS.hero_tertiary_cta_text,
    hero_image_url:
      typeof row.hero_image_url === "string" && row.hero_image_url.trim()
        ? row.hero_image_url.trim()
        : DEFAULT_SITE_SETTINGS.hero_image_url,
    home_sections_content: normalizeHomeSectionsContent(
      row.home_sections_content,
      DEFAULT_HOME_SECTIONS_CONTENT
    ),
    operational_address:
      typeof row.operational_address === "string" &&
      row.operational_address.trim()
        ? row.operational_address.trim()
        : DEFAULT_SITE_SETTINGS.operational_address,
    about_us_content:
      typeof row.about_us_content === "string" && row.about_us_content.trim()
        ? row.about_us_content.trim()
        : DEFAULT_SITE_SETTINGS.about_us_content,
    privacy_policy_content:
      typeof row.privacy_policy_content === "string" &&
      row.privacy_policy_content.trim()
        ? row.privacy_policy_content.trim()
        : DEFAULT_SITE_SETTINGS.privacy_policy_content,
    terms_content:
      typeof row.terms_content === "string" && row.terms_content.trim()
        ? row.terms_content.trim()
        : DEFAULT_SITE_SETTINGS.terms_content,
    refund_policy_content:
      typeof row.refund_policy_content === "string" &&
      row.refund_policy_content.trim()
        ? row.refund_policy_content.trim()
        : DEFAULT_SITE_SETTINGS.refund_policy_content,
  };
}

export async function getCachedSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("site-settings");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return DEFAULT_SITE_SETTINGS;
  }

  try {
    const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return DEFAULT_SITE_SETTINGS;
    }

    return mapSiteSettingsRow(data as Record<string, unknown>);
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export const getSiteSettings = cache(async function getSiteSettings(): Promise<SiteSettings> {
  return getCachedSiteSettings();
});

export const getCurrentUserProfile = cache(
  async function getCurrentUserProfile(): Promise<UserProfile | null> {
    if (!isSupabaseConfigured()) {
      return null;
    }

    try {
      const supabase = await createClient();
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        return null;
      }

      let profileRow: {
        full_name?: string | null;
        phone?: string | null;
        email?: string | null;
        role?: string | null;
      } | null = null;

      const { data: rowWithRole, error: roleQueryError } = await supabase
        .from("profiles")
        .select("full_name, phone, email, role")
        .eq("id", user.id)
        .maybeSingle();

      if (roleQueryError && roleQueryError.message.includes("role")) {
        const { data: rowBasic } = await supabase
          .from("profiles")
          .select("full_name, phone, email")
          .eq("id", user.id)
          .maybeSingle();
        profileRow = rowBasic;
      } else {
        profileRow = rowWithRole;
      }

      if (!profileRow && isAdminClientConfigured()) {
        try {
          const adminClient = createAdminClient();
          const { data: adminProfileRow } = await adminClient
            .from("profiles")
            .select("full_name, phone, email, role")
            .eq("id", user.id)
            .maybeSingle();
          if (adminProfileRow) {
            profileRow = adminProfileRow;
          }
        } catch {
          // Ignore admin lookup failure here; fall back to JWT metadata
        }
      }

      const meta = user.user_metadata ?? {};
      const appMeta = user.app_metadata ?? {};
      const configuredAdminEmail = (process.env.ADMIN_EMAIL || "")
        .trim()
        .toLowerCase();
      const matchesAdminEmail =
        Boolean(configuredAdminEmail) &&
        user.email?.trim().toLowerCase() === configuredAdminEmail;

      return {
        id: user.id,
        email: profileRow?.email || user.email || "",
        full_name:
          profileRow?.full_name ||
          (typeof meta.full_name === "string" ? meta.full_name : "") ||
          user.email?.split("@")[0] ||
          "Seller",
        phone:
          profileRow?.phone ??
          (typeof meta.phone === "string" ? meta.phone : "") ??
          "",
        role: matchesAdminEmail
          ? "admin"
          : profileRow?.role ||
            (typeof appMeta.role === "string" ? appMeta.role : undefined) ||
            (typeof meta.role === "string" ? meta.role : undefined) ||
            "user",
      };
    } catch {
      return null;
    }
  }
);

export async function getViewerWithEnrolledCourseIds(): Promise<{
  userId: string | null;
  isLoggedIn: boolean;
  enrolledCourseIds: string[];
}> {
  const profile = await getCurrentUserProfile();
  if (!profile || !isSupabaseConfigured()) {
    return {
      userId: profile?.id ?? null,
      isLoggedIn: Boolean(profile),
      enrolledCourseIds: [],
    };
  }

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("enrollments")
      .select("course_id")
      .eq("user_id", profile.id);

    return {
      userId: profile.id,
      isLoggedIn: true,
      enrolledCourseIds: (data ?? []).map((row) =>
        String((row as { course_id?: unknown }).course_id ?? "")
      ),
    };
  } catch {
    return {
      userId: profile.id,
      isLoggedIn: true,
      enrolledCourseIds: [],
    };
  }
}

export async function getActiveServices(): Promise<{
  services: Service[];
  isPreviewMode: boolean;
  errorMessage?: string;
}> {
  if (!isSupabaseConfigured()) {
    return {
      services: PREVIEW_SERVICES,
      isPreviewMode: true,
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("services")
      .select(
        "id, title, description, platforms, price_label, image_url, is_highlight, is_active, display_order, created_at"
      )
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      return {
        services: [],
        isPreviewMode: false,
        errorMessage: error.message,
      };
    }

    return {
      services: (data ?? []).map((row) =>
        normalizeService(row as Record<string, unknown>)
      ),
      isPreviewMode: false,
    };
  } catch (err) {
    return {
      services: [],
      isPreviewMode: false,
      errorMessage:
        err instanceof Error ? err.message : "Failed to load services.",
    };
  }
}

export async function getServiceById(id: string): Promise<{
  service: Service | null;
  isPreviewMode: boolean;
  errorMessage?: string;
}> {
  if (!isSupabaseConfigured()) {
    const match = PREVIEW_SERVICES.find((item) => item.id === id) ?? null;
    return {
      service: match,
      isPreviewMode: true,
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("services")
      .select(
        "id, title, description, platforms, price_label, image_url, sub_services, is_highlight, is_active, display_order, created_at"
      )
      .eq("id", id)
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      return {
        service: null,
        isPreviewMode: false,
        errorMessage: error.message,
      };
    }

    if (!data) {
      return {
        service: null,
        isPreviewMode: false,
      };
    }

    return {
      service: normalizeService(data as Record<string, unknown>),
      isPreviewMode: false,
    };
  } catch (err) {
    return {
      service: null,
      isPreviewMode: false,
      errorMessage:
        err instanceof Error ? err.message : "Failed to load service details.",
    };
  }
}

export async function getActiveCourses(): Promise<{
  courses: Course[];
  isPreviewMode: boolean;
  errorMessage?: string;
}> {
  if (!isSupabaseConfigured()) {
    return {
      courses: PREVIEW_COURSES,
      isPreviewMode: true,
    };
  }

  try {
    const supabase = await createClient();
    const primary = await supabase
      .from("courses")
      .select(
        "id, title, description, type, price, image_url, access_link, display_order, is_active, countdown_enabled, countdown_target, countdown_show_days, countdown_show_hours, countdown_show_minutes, countdown_show_seconds, countdown_label, created_at"
      )
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    let rows: Record<string, unknown>[] = (primary.data ?? []) as Record<
      string,
      unknown
    >[];
    let error = primary.error;

    // Graceful fallback if display_order or countdown_* columns haven't been added yet
    if (
      error &&
      (error.message.includes("display_order") ||
        error.message.includes("countdown_"))
    ) {
      const retry = await supabase
        .from("courses")
        .select(
          "id, title, description, type, price, image_url, access_link, is_active, created_at"
        )
        .eq("is_active", true)
        .order("created_at", { ascending: true });
      rows = (retry.data ?? []) as Record<string, unknown>[];
      error = retry.error;
    }

    if (error) {
      return {
        courses: [],
        isPreviewMode: false,
        errorMessage: error.message,
      };
    }

    return {
      courses: rows.map((row) => normalizeCourse(row)),
      isPreviewMode: false,
    };
  } catch (err) {
    return {
      courses: [],
      isPreviewMode: false,
      errorMessage:
        err instanceof Error ? err.message : "Failed to load workshops.",
    };
  }
}

export async function getUserEnrollments(userId: string): Promise<{
  enrollments: Enrollment[];
  errorMessage?: string;
}> {
  if (!isSupabaseConfigured()) {
    return { enrollments: [] };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("enrollments")
      .select("*, courses(*)")
      .eq("user_id", userId)
      .order("enrolled_at", { ascending: false });

    if (error) {
      return {
        enrollments: [],
        errorMessage: error.message,
      };
    }

    const enrollments: Enrollment[] = (data ?? []).map((raw) => {
      const record = raw as Record<string, unknown>;
      const courseData = record.courses as Record<string, unknown> | null;
      return {
        id: String(record.id ?? ""),
        user_id: String(record.user_id ?? ""),
        course_id: String(record.course_id ?? ""),
        amount_paid:
          typeof record.amount_paid === "number"
            ? record.amount_paid
            : typeof record.amount === "number"
              ? record.amount
              : Number(record.amount_paid ?? record.amount ?? 0),
        payment_status: String(
          record.payment_status ?? record.status ?? "paid"
        ),
        payment_reference:
          (typeof record.payment_reference === "string" &&
            record.payment_reference) ||
          (typeof record.razorpay_payment_id === "string" &&
            record.razorpay_payment_id) ||
          (typeof record.payment_id === "string" && record.payment_id) ||
          null,
        enrolled_at: String(record.enrolled_at ?? ""),
        courses: courseData ? normalizeCourse(courseData) : null,
      };
    });

    return { enrollments };
  } catch (err) {
    return {
      enrollments: [],
      errorMessage:
        err instanceof Error ? err.message : "Failed to load enrollments.",
    };
  }
}

export async function getActiveResults(): Promise<ResultItem[]> {
  if (!isSupabaseConfigured()) {
    return PREVIEW_RESULTS;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("results")
      .select("id, title, description, image_url, display_order, is_active, created_at")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      return [];
    }

    return (data ?? []).map((row) =>
      normalizeResult(row as Record<string, unknown>)
    );
  } catch {
    return [];
  }
}

export async function getApprovedReviews(): Promise<ReviewItem[]> {
  if (!isSupabaseConfigured()) {
    return PREVIEW_REVIEWS;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("id, reviewer_name, business_name, rating, comment, is_approved, created_at")
      .eq("is_approved", true)
      .order("created_at", { ascending: false });

    if (error) {
      return [];
    }

    return (data ?? []).map((row) =>
      normalizeReview(row as Record<string, unknown>)
    );
  } catch {
    return [];
  }
}

export async function getActiveFaqs(): Promise<FaqItem[]> {
  if (!isSupabaseConfigured()) {
    return PREVIEW_FAQS;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("faqs")
      .select("id, question, answer, display_order, is_active, created_at")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      return [];
    }

    return (data ?? []).map((row) =>
      normalizeFaq(row as Record<string, unknown>)
    );
  } catch {
    return [];
  }
}

export type QueryClientLike = SupabaseClient;

export async function fetchAdminServices(client: QueryClientLike): Promise<{
  services: Service[];
  error?: string;
}> {
  const { data, error } = await client
    .from("services")
    .select(
      "id, title, description, platforms, price_label, image_url, sub_services, is_highlight, is_active, display_order, created_at"
    )
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return { services: [], error: error.message };
  }

  return {
    services: (data ?? []).map((row) =>
      normalizeService(row as Record<string, unknown>)
    ),
  };
}

export async function fetchAdminCourses(client: QueryClientLike): Promise<{
  courses: Course[];
  error?: string;
}> {
  const primary = await client
    .from("courses")
    .select(
      "id, title, description, type, price, image_url, access_link, whatsapp_link, group_link, display_order, is_active, countdown_enabled, countdown_target, countdown_show_days, countdown_show_hours, countdown_show_minutes, countdown_show_seconds, countdown_label, created_at"
    )
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  let rows: Record<string, unknown>[] = (primary.data ?? []) as Record<
    string,
    unknown
  >[];
  let error = primary.error;

  if (
    error &&
    (error.message.includes("display_order") ||
      error.message.includes("countdown_") ||
      error.message.includes("whatsapp_link") ||
      error.message.includes("group_link"))
  ) {
    const retry = await client
      .from("courses")
      .select(
        "id, title, description, type, price, image_url, access_link, is_active, created_at"
      )
      .order("created_at", { ascending: true });
    rows = (retry.data ?? []) as Record<string, unknown>[];
    error = retry.error;
  }

  if (error) {
    return { courses: [], error: error.message };
  }

  return {
    courses: rows.map((row) => normalizeCourse(row)),
  };
}

export async function fetchAdminResults(client: QueryClientLike): Promise<{
  results: ResultItem[];
  error?: string;
}> {
  const { data, error } = await client
    .from("results")
    .select(
      "id, title, description, image_url, display_order, is_active, created_at"
    )
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return { results: [], error: error.message };
  }

  return {
    results: (data ?? []).map((row) =>
      normalizeResult(row as Record<string, unknown>)
    ),
  };
}

export async function fetchAdminReviews(client: QueryClientLike): Promise<{
  reviews: ReviewItem[];
  error?: string;
}> {
  const { data, error } = await client
    .from("reviews")
    .select(
      "id, reviewer_name, business_name, rating, comment, is_approved, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return { reviews: [], error: error.message };
  }

  return {
    reviews: (data ?? []).map((row) =>
      normalizeReview(row as Record<string, unknown>)
    ),
  };
}

export async function fetchAdminFaqs(client: QueryClientLike): Promise<{
  faqs: FaqItem[];
  error?: string;
}> {
  const { data, error } = await client
    .from("faqs")
    .select("id, question, answer, display_order, is_active, created_at")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return { faqs: [], error: error.message };
  }

  return {
    faqs: (data ?? []).map((row) =>
      normalizeFaq(row as Record<string, unknown>)
    ),
  };
}

export async function fetchAdminSiteSettings(client: QueryClientLike): Promise<{
  settings: SiteSettings;
  error?: string;
}> {
  const { data, error } = await client
    .from("site_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) {
    return { settings: DEFAULT_SITE_SETTINGS, error: error.message };
  }

  return {
    settings: data
      ? mapSiteSettingsRow(data as Record<string, unknown>)
      : DEFAULT_SITE_SETTINGS,
  };
}

export async function fetchAdminEnrollments(client: QueryClientLike): Promise<{
  enrollments: AdminEnrollmentRow[];
  error?: string;
}> {
  const [enrollmentsRes, profilesRes] = await Promise.all([
    client
      .from("enrollments")
      .select("*, courses(title)")
      .order("enrolled_at", { ascending: false }),
    client.from("profiles").select("id, full_name, email"),
  ]);

  if (enrollmentsRes.error) {
    return { enrollments: [], error: enrollmentsRes.error.message };
  }

  const profileMap = new Map<
    string,
    { full_name: string; email: string }
  >();
  (profilesRes.data ?? []).forEach((p) => {
    const row = p as Record<string, unknown>;
    profileMap.set(String(row.id ?? ""), {
      full_name: String(row.full_name ?? "Student"),
      email: String(row.email ?? ""),
    });
  });

  const enrollments: AdminEnrollmentRow[] = (enrollmentsRes.data ?? []).map(
    (raw) => {
      const record = raw as Record<string, unknown>;
      const userId = String(record.user_id ?? "");
      const profile = profileMap.get(userId);
      const courseObj = record.courses as Record<string, unknown> | null;

      return {
        id: String(record.id ?? ""),
        user_id: userId,
        course_id: String(record.course_id ?? ""),
        student_name:
          profile?.full_name ||
          (typeof record.user_name === "string" && record.user_name.trim()) ||
          "Registered Seller",
        student_email:
          profile?.email ||
          (typeof record.user_email === "string" && record.user_email.trim()) ||
          userId.slice(0, 8),
        course_title: String(courseObj?.title ?? "Course"),
        amount_paid:
          typeof record.amount_paid === "number"
            ? record.amount_paid
            : typeof record.amount === "number"
              ? record.amount
              : Number(record.amount_paid ?? record.amount ?? 0),
        payment_reference:
          (typeof record.payment_reference === "string" &&
            record.payment_reference) ||
          (typeof record.razorpay_payment_id === "string" &&
            record.razorpay_payment_id) ||
          (typeof record.payment_id === "string" && record.payment_id) ||
          null,
        payment_status: String(
          record.payment_status ?? record.status ?? "paid"
        ),
        enrolled_at: String(record.enrolled_at ?? ""),
      };
    }
  );

  return {
    enrollments,
    error: profilesRes.error ? `profiles: ${profilesRes.error.message}` : undefined,
  };
}

export async function getAdminDashboardData(): Promise<{
  services: Service[];
  courses: Course[];
  results: ResultItem[];
  reviews: ReviewItem[];
  faqs: FaqItem[];
  siteSettings: SiteSettings;
  errors: string[];
}> {
  if (!isSupabaseConfigured()) {
    return {
      services: [],
      courses: [],
      results: [],
      reviews: [],
      faqs: [],
      siteSettings: DEFAULT_SITE_SETTINGS,
      errors: [
        "Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY missing).",
      ],
    };
  }

  const client = isAdminClientConfigured()
    ? createAdminClient()
    : await createClient();

  const [
    servicesRes,
    coursesRes,
    resultsRes,
    reviewsRes,
    faqsRes,
    settingsRes,
  ] = await Promise.all([
    fetchAdminServices(client),
    fetchAdminCourses(client),
    fetchAdminResults(client),
    fetchAdminReviews(client),
    fetchAdminFaqs(client),
    fetchAdminSiteSettings(client),
  ]);

  const errors: string[] = [];
  if (servicesRes.error) errors.push(`Services: ${servicesRes.error}`);
  if (coursesRes.error) errors.push(`Workshops & Courses: ${coursesRes.error}`);
  if (resultsRes.error) errors.push(`Our Results: ${resultsRes.error}`);
  if (reviewsRes.error) errors.push(`Reviews: ${reviewsRes.error}`);
  if (faqsRes.error) errors.push(`FAQs: ${faqsRes.error}`);
  if (settingsRes.error) errors.push(`Site Settings: ${settingsRes.error}`);

  return {
    services: servicesRes.services,
    courses: coursesRes.courses,
    results: resultsRes.results,
    reviews: reviewsRes.reviews,
    faqs: faqsRes.faqs,
    siteSettings: settingsRes.settings,
    errors,
  };
}
