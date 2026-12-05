import {
  FALLBACK_COURSE_IMAGE,
  getCurrentUserProfile,
  getUserEnrollments,
} from "@/lib/data";
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  GraduationCap,
  Lock,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

function formatDate(dateString: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
}

async function YourCoursesContent() {
  const userProfile = await getCurrentUserProfile();

  if (!userProfile) {
    redirect("/auth?next=/your-courses");
  }

  const { enrollments, errorMessage } = await getUserEnrollments(userProfile.id);

  return (
    <div>
      {/* Header — White */}
      <section className="border-b border-[#E5E0D8] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-14 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="space-y-2">
            <span className="inline-block rounded-full bg-[#F5F1EB] px-4 py-1.5 text-xs font-semibold text-[#1B4332]">
              Your Learning Library
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-[#1F2933] sm:text-4xl">
              Your Enrolled Courses
            </h1>
            <p className="text-sm text-[#52606D]">
              Access live session links, recordings, and workshop materials.
            </p>
          </div>

          <Link
            href="/workshops"
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#1B4332] px-5 py-2.5 text-xs font-semibold text-[#1B4332] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5F1EB]"
          >
            Browse More Workshops
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Content — Warm Beige */}
      <section className="bg-[#F5F1EB]">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Unable to load enrolled courses: {errorMessage}
            </div>
          )}

          {enrollments.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D9D4CC] bg-white px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F1EB] text-[#1B4332]">
                <GraduationCap className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#1F2933]">
                You haven&apos;t enrolled in any workshops yet
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-[#52606D]">
                Explore our upcoming live workshops and self-paced marketplace
                courses to start scaling across India.
              </p>
              <Link
                href="/workshops"
                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
              >
                Explore Workshops
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {enrollments.map((enrollment) => {
                const course = enrollment.courses;
                if (!course) return null;

                return (
                  <article
                    key={enrollment.id}
                    className="flex flex-col overflow-hidden rounded-3xl border border-[#E5E0D8] bg-white"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F1EB]">
                      <Image
                        src={course.image_url || FALLBACK_COURSE_IMAGE}
                        alt={course.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#F5F1EB] px-3 py-1 text-xs font-semibold text-[#1B4332]">
                            {course.type}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-[#52606D]">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(enrollment.enrolled_at)}
                          </span>
                        </div>

                        <h2 className="text-lg font-bold leading-snug text-[#1F2933]">
                          {course.title}
                        </h2>

                        <p className="text-sm leading-relaxed text-[#52606D]">
                          {course.description}
                        </p>
                      </div>

                      <div className="mt-6 border-t border-[#E5E0D8] pt-4">
                        {course.access_link ? (
                          <a
                            href={course.access_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
                          >
                            Join WhatsApp Class Group
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        ) : (
                          <div className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F5F1EB] px-4 py-2.5 text-xs font-medium text-[#52606D]">
                            <Lock className="h-3.5 w-3.5" />
                            Access link shared prior to session
                          </div>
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
    </div>
  );
}

function CoursesSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 animate-pulse">
      <div className="h-32 rounded-3xl bg-[#F5F1EB]" />
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <div className="h-72 rounded-3xl bg-[#F5F1EB]" />
        <div className="h-72 rounded-3xl bg-[#F5F1EB]" />
      </div>
    </div>
  );
}

export default function YourCoursesPage() {
  return (
    <Suspense fallback={<CoursesSkeleton />}>
      <YourCoursesContent />
    </Suspense>
  );
}
