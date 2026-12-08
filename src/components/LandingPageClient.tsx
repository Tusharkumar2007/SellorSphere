"use client";

import { MarketplaceLogos } from "@/components/MarketplaceLogos";
import { PreviewBanner } from "@/components/PreviewBanner";
import { ServicesMarqueeCarousel } from "@/components/ServicesMarqueeCarousel";
import { WorkshopCountdown } from "@/components/WorkshopCountdown";
import {
  WorkshopEnrollModal,
  formatINR,
} from "@/components/WorkshopEnrollModal";
import { FALLBACK_COURSE_IMAGE, FALLBACK_RESULT_IMAGE } from "@/lib/normalizers";
import {
  Course,
  FaqItem,
  HeroStatItem,
  ResultItem,
  ReviewItem,
  Service,
  SiteSettings,
} from "@/types/database";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  IndianRupee,
  Layers,
  Loader2,
  MessageSquarePlus,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CSSProperties, FormEvent, useMemo, useState } from "react";

interface LandingPageClientProps {
  services: Service[];
  featuredCourses: Course[];
  results: ResultItem[];
  initialReviews: ReviewItem[];
  faqs: FaqItem[];
  enrolledCourseIds: string[];
  isLoggedIn: boolean;
  userId: string | null;
  siteSettings: SiteSettings;
  isPreviewMode: boolean;
  errorMessage?: string;
}

const FALLBACK_METRICS: HeroStatItem[] = [
  { value: "6+", label: "Marketplaces" },
  { value: "100%", label: "Dedicated Support" },
  { value: "End-to-End", label: "Growth" },
  { value: "Live", label: "Seller Workshops" },
];

export function LandingPageClient({
  services,
  featuredCourses,
  results,
  initialReviews,
  faqs,
  enrolledCourseIds: initialEnrolledIds,
  isLoggedIn,
  userId,
  siteSettings,
  isPreviewMode,
  errorMessage,
}: LandingPageClientProps) {
  const router = useRouter();
  const [enrolledIds, setEnrolledIds] = useState<string[]>(initialEnrolledIds);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Customer Reviews state
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewerName, setReviewerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showServicePrices = siteSettings.show_service_prices;
  const whatsappNumber = siteSettings.whatsapp_number;
  const sections = siteSettings.home_sections_content;
  const heroStats =
    Array.isArray(siteSettings.hero_stats) && siteSettings.hero_stats.length > 0
      ? siteSettings.hero_stats
      : FALLBACK_METRICS;

  const { averageRating, reviewCount } = useMemo(() => {
    if (reviews.length === 0) {
      return { averageRating: 0, reviewCount: 0 };
    }
    const total = reviews.reduce((sum, item) => sum + item.rating, 0);
    return {
      averageRating: Number((total / reviews.length).toFixed(1)),
      reviewCount: reviews.length,
    };
  }, [reviews]);

  const jsonLdSchema = useMemo(() => {
    const schema: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: siteSettings.brand_name || "SellorSphere",
      email: siteSettings.contact_email,
      telephone: siteSettings.contact_phone,
      sameAs: [
        siteSettings.instagram_url,
        siteSettings.youtube_url,
        siteSettings.facebook_url,
      ].filter(Boolean),
    };

    if (siteSettings.logo_url) {
      schema.logo = siteSettings.logo_url;
    }

    if (reviewCount > 0) {
      schema.aggregateRating = {
        "@type": "AggregateRating",
        ratingValue: averageRating.toFixed(1),
        bestRating: "5",
        worstRating: "1",
        ratingCount: reviewCount,
      };
    }

    return JSON.stringify(schema);
  }, [averageRating, reviewCount, siteSettings]);

  const handleEnrollClick = (course: Course) => {
    if (!isLoggedIn) {
      router.push("/auth?next=/workshops");
      return;
    }
    setSelectedCourse(course);
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setReviewNotice(null);

    const trimmedName = reviewerName.trim();
    const trimmedComment = comment.trim();
    if (!trimmedName || !trimmedComment) {
      setReviewNotice({
        type: "error",
        text: "Please enter your name and review comment.",
      });
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewer_name: trimmedName,
          business_name: businessName.trim(),
          rating,
          comment: trimmedComment,
        }),
      });

      const data = (await res.json()) as {
        review?: ReviewItem;
        error?: string;
      };

      if (!res.ok || !data.review) {
        setReviewNotice({
          type: "error",
          text: data.error || "Unable to submit review.",
        });
        return;
      }

      setReviews((prev) => [data.review!, ...prev]);
      setReviewerName("");
      setBusinessName("");
      setRating(5);
      setComment("");
      setReviewFormOpen(false);
      setReviewNotice({
        type: "success",
        text: "Thank you! Your review has been published.",
      });
      router.refresh();
    } catch (err) {
      setReviewNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to submit review.",
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div>
      {/* JSON-LD Organization + AggregateRating Schema for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdSchema }}
      />

      {/* SECTION 1: Hero Banner — Pure White (#FFFFFF) */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-16">
          <div className="space-y-5">
            <h1
              className="hero-dynamic-title font-bold leading-[1.12] tracking-tight text-[#1F2933]"
              style={
                {
                  "--hero-title-mobile": `${siteSettings.hero_title_size_mobile}px`,
                  "--hero-title-desktop": `${siteSettings.hero_title_size_desktop}px`,
                } as CSSProperties
              }
            >
              {siteSettings.hero_title}
            </h1>

            <p className="max-w-lg text-base text-[#52606D] sm:text-lg">
              {siteSettings.hero_subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/services"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
              >
                {siteSettings.hero_primary_cta_text}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/workshops"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#1B4332] bg-white px-6 py-3.5 text-sm font-semibold text-[#1B4332] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5F1EB]"
              >
                {siteSettings.hero_secondary_cta_text}
              </Link>
              <a
                href="#results"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D9D4CC] bg-[#F5F1EB] px-6 py-3.5 text-sm font-semibold text-[#1F2933] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1B4332] hover:text-[#1B4332]"
              >
                {siteSettings.hero_tertiary_cta_text}
              </a>
            </div>
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#E5E0D8] bg-[#F5F1EB]">
            <Image
              src={
                siteSettings.hero_image_url ||
                "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1400&q=85"
              }
              alt={siteSettings.hero_title || "Indian e-commerce brand packaging"}
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* SECTION 2: Marketplace Logos & Stats Strip — Warm Beige (#F5F1EB) */}
      <section className="border-y border-[#E5E0D8] bg-[#F5F1EB]">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="space-y-4">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#52606D]">
              Supported Marketplaces
            </p>
            <MarketplaceLogos />
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {heroStats.map((metric, idx) => (
              <div
                key={`${metric.label}-${idx}`}
                className="rounded-2xl border border-[#E5E0D8] bg-white px-5 py-4 text-center"
              >
                <p className="text-2xl font-bold tracking-tight text-[#1B4332]">
                  {metric.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#52606D]">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Our Services Showcase — Pure White (#FFFFFF) */}
      <section id="services" className="bg-white">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <h2 className="text-3xl font-bold tracking-tight text-[#1F2933] sm:text-4xl">
                {sections.services_title}
              </h2>
              <p className="text-sm text-[#52606D]">
                {sections.services_subtitle}
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#1B4332] transition-opacity hover:underline"
            >
              View All Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {sections.services_banner_image_url && (
            <div className="relative aspect-[21/6] w-full overflow-hidden rounded-3xl border border-[#E5E0D8] bg-[#F5F1EB]">
              <Image
                src={sections.services_banner_image_url}
                alt={sections.services_title}
                fill
                className="object-cover"
              />
            </div>
          )}

          {isPreviewMode && <PreviewBanner entityName="services" />}

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Unable to load live services: {errorMessage}
            </div>
          )}

          {services.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D9D4CC] bg-[#F5F1EB] px-6 py-14 text-center">
              <Layers className="h-10 w-10 text-[#1B4332]" />
              <h3 className="mt-3 text-base font-semibold text-[#1F2933]">
                No active services found
              </h3>
            </div>
          ) : (
            <ServicesMarqueeCarousel
              services={services}
              showServicePrices={showServicePrices}
            />
          )}
        </div>
      </section>

      {/* SECTION 4: Our Results — Warm Beige (#F5F1EB) */}
      <section id="results" className="border-y border-[#E5E0D8] bg-[#F5F1EB]">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="text-3xl font-bold tracking-tight text-[#1F2933] sm:text-4xl">
              {sections.results_title}
            </h2>
            <p className="text-sm text-[#52606D]">
              {sections.results_subtitle}
            </p>
          </div>

          {sections.results_banner_image_url && (
            <div className="relative aspect-[21/6] w-full overflow-hidden rounded-3xl border border-[#E5E0D8] bg-white">
              <Image
                src={sections.results_banner_image_url}
                alt={sections.results_title}
                fill
                className="object-cover"
              />
            </div>
          )}

          {results.length === 0 ? (
            <div className="rounded-3xl border border-[#E5E0D8] bg-white p-10 text-center text-sm text-[#52606D]">
              Case study results published in Admin will appear here.
            </div>
          ) : (
            <div className="grid gap-7 md:grid-cols-3">
              {results.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-3xl border border-[#E5E0D8] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-white">
                    <Image
                      src={item.image_url || FALLBACK_RESULT_IMAGE}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-6">
                    <h3 className="text-lg font-bold text-[#1F2933]">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#52606D]">
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: Featured Workshops Preview — Pure White (#FFFFFF) */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="text-3xl font-bold tracking-tight text-[#1F2933] sm:text-4xl">
              {sections.workshops_title}
            </h2>
            <Link
              href="/workshops"
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#1B4332] transition-opacity hover:underline"
            >
              View All Workshops
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {sections.workshops_banner_image_url && (
            <div className="relative aspect-[21/6] w-full overflow-hidden rounded-3xl border border-[#E5E0D8] bg-[#F5F1EB]">
              <Image
                src={sections.workshops_banner_image_url}
                alt={sections.workshops_title}
                fill
                className="object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-7">
            {featuredCourses.slice(0, 2).map((course) => {
              const isEnrolled = enrolledIds.includes(course.id);

              return (
                <article
                  key={course.id}
                  className="group flex h-[300px] w-[300px] flex-col overflow-hidden rounded-3xl border border-[#E5E0D8] bg-white transition-all duration-300 hover:-translate-y-2 hover:border-[#1B4332] hover:shadow-xl sm:h-[340px] sm:w-[340px]"
                >
                  <button
                    type="button"
                    onClick={() =>
                      isEnrolled
                        ? router.push("/your-courses")
                        : handleEnrollClick(course)
                    }
                    aria-label={
                      isEnrolled
                        ? `Open ${course.title} in Your Courses`
                        : `Enroll in ${course.title}`
                    }
                    className="relative block h-[126px] w-full shrink-0 cursor-pointer overflow-hidden bg-[#F5F1EB] focus:outline-none sm:h-[145px]"
                  >
                    <Image
                      src={course.image_url || FALLBACK_COURSE_IMAGE}
                      alt={course.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div className="space-y-1.5">
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="rounded-full bg-[#F5F1EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332]">
                            {course.type}
                          </span>
                          {isEnrolled && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B4332]">
                              <BadgeCheck className="h-3.5 w-3.5" />
                              Enrolled
                            </span>
                          )}
                        </div>

                        <WorkshopCountdown
                          enabled={course.countdown_enabled}
                          targetDate={course.countdown_target}
                          showDays={course.countdown_show_days}
                          showHours={course.countdown_show_hours}
                          showMinutes={course.countdown_show_minutes}
                          showSeconds={course.countdown_show_seconds}
                          label={course.countdown_label}
                        />
                      </div>

                      <h3 className="line-clamp-1 text-base font-bold leading-snug text-[#1F2933] sm:text-lg">
                        {course.title}
                      </h3>

                      <p className="line-clamp-2 text-xs leading-relaxed text-[#52606D]">
                        {course.description}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#E5E0D8] pt-2.5">
                      <div className="inline-flex items-center text-base font-bold text-[#1F2933] sm:text-lg">
                        <IndianRupee className="h-4 w-4 text-[#1B4332]" />
                        <span>{formatINR(course.price)}</span>
                      </div>

                      {isEnrolled ? (
                        <Link
                          href="/your-courses"
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1B4332] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B4332] transition-colors duration-200 hover:bg-[#F5F1EB]"
                        >
                          Open Courses
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleEnrollClick(course)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1B4332] px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#143326]"
                        >
                          Enroll Now
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: Customer Reviews & Ratings + Editable FAQs — Warm Beige (#F5F1EB) */}
      <section className="border-t border-[#E5E0D8] bg-[#F5F1EB]">
        <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          {/* Customer Reviews & Ratings */}
          <div className="space-y-8">
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight text-[#1F2933] sm:text-4xl">
                  {sections.reviews_title}
                </h2>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starIndex) => {
                      const filled =
                        averageRating >= starIndex - 0.3 && reviewCount > 0;
                      return (
                        <Star
                          key={starIndex}
                          className={`h-5 w-5 ${
                            filled
                              ? "fill-[#1B4332] text-[#1B4332]"
                              : "text-[#D9D4CC]"
                          }`}
                        />
                      );
                    })}
                  </div>
                  <p className="text-sm font-bold text-[#1F2933]">
                    {reviewCount > 0
                      ? `${averageRating.toFixed(1)} out of 5`
                      : "No reviews yet"}
                  </p>
                  <span className="text-xs text-[#52606D]">
                    ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReviewFormOpen((prev) => !prev);
                  setReviewNotice(null);
                }}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
              >
                <MessageSquarePlus className="h-4 w-4" />
                {reviewFormOpen ? "Close Review Form" : "Write a Review"}
              </button>
            </div>

            {reviewNotice && (
              <div
                className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
                  reviewNotice.type === "success"
                    ? "border-[#1B4332]/25 bg-white text-[#1B4332]"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {reviewNotice.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{reviewNotice.text}</span>
              </div>
            )}

            {/* Inline Write a Review Form */}
            {reviewFormOpen && (
              <form
                onSubmit={handleReviewSubmit}
                className="space-y-4 rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:p-8"
              >
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-[#1F2933]">
                    Your Rating
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => {
                      const active = (hoverRating ?? rating) >= value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          onMouseEnter={() => setHoverRating(value)}
                          onMouseLeave={() => setHoverRating(null)}
                          aria-label={`Rate ${value} out of 5 stars`}
                          className="cursor-pointer rounded-lg p-1 transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-7 w-7 ${
                              active
                                ? "fill-[#1B4332] text-[#1B4332]"
                                : "text-[#D9D4CC]"
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 text-xs font-semibold text-[#1B4332]">
                      {rating} / 5
                    </span>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="review-name"
                      className="block text-xs font-medium text-[#1F2933]"
                    >
                      Your Name
                    </label>
                    <input
                      id="review-name"
                      type="text"
                      required
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="Rohan Mehta"
                      className="w-full rounded-xl border border-[#D9D4CC] bg-white px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="review-business"
                      className="block text-xs font-medium text-[#1F2933]"
                    >
                      Business / Brand Name (optional)
                    </label>
                    <input
                      id="review-business"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="KalaCraft Home Decor"
                      className="w-full rounded-xl border border-[#D9D4CC] bg-white px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="review-comment"
                    className="block text-xs font-medium text-[#1F2933]"
                  >
                    Your Review
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with our marketplace services or workshops..."
                    className="w-full rounded-xl border border-[#D9D4CC] bg-white px-3.5 py-2.5 text-sm text-[#1F2933] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setReviewFormOpen(false)}
                    className="cursor-pointer rounded-full border border-[#D9D4CC] px-5 py-2.5 text-xs font-semibold text-[#1F2933] hover:bg-[#F5F1EB]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143326] disabled:opacity-60"
                  >
                    {submittingReview ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Review"
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Review Cards Grid */}
            {reviews.length === 0 ? (
              <div className="rounded-3xl border border-[#E5E0D8] bg-white p-10 text-center text-sm text-[#52606D]">
                Be the first seller to share a review.
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E5E0D8] bg-white p-6 transition-all duration-200 hover:border-[#1B4332]/40 hover:shadow-sm"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((starIndex) => (
                          <Star
                            key={starIndex}
                            className={`h-4 w-4 ${
                              review.rating >= starIndex
                                ? "fill-[#1B4332] text-[#1B4332]"
                                : "text-[#D9D4CC]"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm leading-relaxed text-[#52606D]">
                        &ldquo;{review.comment}&rdquo;
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#E5E0D8] pt-3">
                      <p className="text-sm font-bold text-[#1F2933]">
                        {review.reviewer_name}
                      </p>
                      {review.business_name && (
                        <p className="text-xs text-[#52606D]">
                          {review.business_name}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Dynamic Editable FAQ Accordion */}
          <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:items-start">
            <h2 className="text-2xl font-bold tracking-tight text-[#1F2933] sm:text-3xl">
              {sections.faqs_title}
            </h2>

            {faqs.length === 0 ? (
              <div className="rounded-2xl border border-[#E5E0D8] bg-white p-6 text-sm text-[#52606D]">
                No FAQs published yet.
              </div>
            ) : (
              <div className="space-y-3">
                {faqs.map((faq, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <div
                      key={faq.id}
                      className="overflow-hidden rounded-2xl border border-[#E5E0D8] bg-white transition-colors duration-200 hover:border-[#1B4332]/40"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : index)}
                        aria-expanded={isOpen}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-[#1F2933] transition-colors hover:bg-[#FAF8F5] sm:text-base"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#1B4332] transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-[#E5E0D8] px-6 py-4 text-sm leading-relaxed text-[#52606D]">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Workshop Enrollment Confirmation Modal */}
      <WorkshopEnrollModal
        course={selectedCourse}
        userId={userId}
        whatsappNumber={whatsappNumber}
        whatsappWorkshopMessage={siteSettings.whatsapp_workshop_message}
        onClose={() => setSelectedCourse(null)}
        onEnrolled={(courseId) =>
          setEnrolledIds((prev) =>
            prev.includes(courseId) ? prev : [...prev, courseId]
          )
        }
      />
    </div>
  );
}
