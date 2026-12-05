import { LandingPageClient } from "@/components/LandingPageClient";
import {
  getActiveCourses,
  getActiveFaqs,
  getActiveResults,
  getActiveServices,
  getApprovedReviews,
  getSiteSettings,
  getViewerWithEnrolledCourseIds,
} from "@/lib/data";
import { connection } from "next/server";
import { Suspense } from "react";

async function HomeContent() {
  await connection();
  const [
    { services, isPreviewMode, errorMessage },
    { courses },
    results,
    reviews,
    faqs,
    siteSettings,
    viewer,
  ] = await Promise.all([
    getActiveServices(),
    getActiveCourses(),
    getActiveResults(),
    getApprovedReviews(),
    getActiveFaqs(),
    getSiteSettings(),
    getViewerWithEnrolledCourseIds(),
  ]);

  return (
    <LandingPageClient
      services={services}
      featuredCourses={courses.slice(0, 2)}
      results={results}
      initialReviews={reviews}
      faqs={faqs}
      enrolledCourseIds={viewer.enrolledCourseIds}
      isLoggedIn={viewer.isLoggedIn}
      userId={viewer.userId}
      siteSettings={siteSettings}
      isPreviewMode={isPreviewMode}
      errorMessage={errorMessage}
    />
  );
}

function HomeSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8 animate-pulse">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="h-72 rounded-3xl bg-[#F5F1EB]" />
        <div className="h-80 rounded-3xl bg-[#F5F1EB]" />
      </div>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-80 rounded-3xl bg-[#F5F1EB]" />
        <div className="h-80 rounded-3xl bg-[#F5F1EB]" />
        <div className="h-80 rounded-3xl bg-[#F5F1EB]" />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
