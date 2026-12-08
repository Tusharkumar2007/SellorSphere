import { WorkshopsGrid } from "@/components/WorkshopsGrid";
import {
  getActiveCourses,
  getSiteSettings,
  getViewerWithEnrolledCourseIds,
} from "@/lib/data";
import { connection } from "next/server";
import { Suspense } from "react";

async function WorkshopsContent() {
  await connection();
  const [{ courses, isPreviewMode, errorMessage }, siteSettings, viewer] =
    await Promise.all([
      getActiveCourses(),
      getSiteSettings(),
      getViewerWithEnrolledCourseIds(),
    ]);

  return (
    <WorkshopsGrid
      courses={courses}
      enrolledCourseIds={viewer.enrolledCourseIds}
      isLoggedIn={viewer.isLoggedIn}
      userId={viewer.userId}
      whatsappNumber={siteSettings.whatsapp_number}
      whatsappWorkshopMessage={siteSettings.whatsapp_workshop_message}
      isPreviewMode={isPreviewMode}
      errorMessage={errorMessage}
    />
  );
}

function WorkshopsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 animate-pulse">
      <div className="h-36 rounded-3xl bg-[#F5F1EB]" />
      <div className="grid gap-8 md:grid-cols-2">
        <div className="h-80 rounded-3xl bg-[#F5F1EB]" />
        <div className="h-80 rounded-3xl bg-[#F5F1EB]" />
      </div>
    </div>
  );
}

export default function WorkshopsPage() {
  return (
    <Suspense fallback={<WorkshopsSkeleton />}>
      <WorkshopsContent />
    </Suspense>
  );
}
