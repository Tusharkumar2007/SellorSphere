"use client";

import { PreviewBanner } from "@/components/PreviewBanner";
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
  isPreviewMode: boolean;
  errorMessage?: string;
}

export function WorkshopsGrid({
  courses,
  enrolledCourseIds: initialEnrolledIds,
  isLoggedIn,
  userId,
  whatsappNumber,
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
            <div className="grid gap-8 md:grid-cols-2">
              {courses.map((course) => {
                const isEnrolled = enrolledIds.includes(course.id);

                return (
                  <article
                    key={course.id}
                    className="flex flex-col overflow-hidden rounded-3xl border border-[#E5E0D8] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1B4332]/40 hover:shadow-xl"
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F5F1EB]">
                      <Image
                        src={
                          course.image_url ||
                          "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80"
                        }
                        alt={course.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#F5F1EB] px-3 py-1 text-xs font-semibold text-[#1B4332]">
                            {course.type || "Workshop"}
                          </span>

                          {isEnrolled && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4332]">
                              <BadgeCheck className="h-4 w-4" />
                              Enrolled
                            </span>
                          )}
                        </div>

                        <h2 className="text-xl font-bold leading-snug text-[#1F2933] sm:text-2xl">
                          {course.title}
                        </h2>

                        <p className="text-sm leading-relaxed text-[#52606D]">
                          {course.description}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E0D8] pt-5">
                        <div className="inline-flex items-center text-2xl font-bold text-[#1F2933]">
                          <IndianRupee className="h-5 w-5 text-[#1B4332]" />
                          <span>{formatINR(course.price)}</span>
                        </div>

                        {isEnrolled ? (
                          <Link
                            href="/your-courses"
                            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#1B4332] bg-white px-5 py-2.5 text-sm font-semibold text-[#1B4332] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5F1EB]"
                          >
                            Open Your Courses
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleEnrollClick(course)}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
                          >
                            Enroll Now
                            <ArrowRight className="h-4 w-4" />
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
