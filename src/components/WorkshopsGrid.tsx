"use client";

import { PreviewBanner } from "@/components/PreviewBanner";
import { WorkshopCountdown } from "@/components/WorkshopCountdown";
import {
  WorkshopEnrollModal,
  formatINR,
} from "@/components/WorkshopEnrollModal";
import { Course } from "@/types/database";
import {
  ArrowRight,
  BadgeCheck,
  GraduationCap,
  IndianRupee,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface WorkshopsGridProps {
  courses: Course[];
  enrolledCourseIds: string[];
  isLoggedIn: boolean;
  userId: string | null;
  whatsappNumber: string;
  whatsappWorkshopMessage?: string;
  isPreviewMode: boolean;
  errorMessage?: string;
}

export function WorkshopsGrid({
  courses,
  enrolledCourseIds: initialEnrolledIds,
  isLoggedIn,
  userId,
  whatsappNumber,
  whatsappWorkshopMessage,
  isPreviewMode,
  errorMessage,
}: WorkshopsGridProps) {
  const router = useRouter();
  const [enrolledIds, setEnrolledIds] = useState<string[]>(initialEnrolledIds);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const handleEnrollClick = (course: Course) => {
    if (!isLoggedIn) {
      router.push("/auth?next=/workshops");
      return;
    }
    setSelectedCourse(course);
  };

  return (
    <div>
      {/* Header Section — Pure White */}
      <section className="border-b border-[#E5E0D8] bg-white">
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <span className="inline-block rounded-full bg-[#F5F1EB] px-4 py-1.5 text-xs font-semibold tracking-wide text-[#1B4332]">
            Seller Education &amp; Cohorts
          </span>
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-[#1F2933] sm:text-4xl lg:text-5xl">
            Practical Marketplace Workshops
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#52606D]">
            Live weekend bootcamps, catalog optimization labs, and brand
            scaling cohorts built for Indian e-commerce founders.
          </p>
        </div>
      </section>

      {/* Workshops Grid Section — Warm Beige */}
      <section className="bg-[#F5F1EB]">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          {isPreviewMode && <PreviewBanner entityName="workshops" />}

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Unable to load workshops: {errorMessage}
            </div>
          )}

          {courses.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D9D4CC] bg-white px-6 py-16 text-center">
              <GraduationCap className="h-10 w-10 text-[#1B4332]" />
              <h2 className="mt-3 text-base font-semibold text-[#1F2933]">
                No active workshops right now
              </h2>
              <p className="mt-1 text-xs text-[#52606D]">
                Active workshops added to your Supabase `courses` table will
                appear here.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-7">
              {courses.map((course) => {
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
                        src={
                          course.image_url ||
                          "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80"
                        }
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
                              {course.type || "Workshop"}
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

                        <h2 className="line-clamp-1 text-base font-bold leading-snug text-[#1F2933] sm:text-lg">
                          {course.title}
                        </h2>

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
          )}
        </div>
      </section>

      <WorkshopEnrollModal
        course={selectedCourse}
        userId={userId}
        whatsappNumber={whatsappNumber}
        whatsappWorkshopMessage={whatsappWorkshopMessage}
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
