import { AdminDashboard } from "@/components/AdminDashboard";
import { getAdminDashboardData, getCurrentUserProfile } from "@/lib/data";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

async function AdminContent() {
  await connection();
  const userProfile = await getCurrentUserProfile();

  if (!userProfile || userProfile.role !== "admin") {
    redirect("/");
  }

  const {
    services,
    courses,
    results,
    reviews,
    faqs,
    siteSettings,
    errors,
  } = await getAdminDashboardData();

  return (
    <AdminDashboard
      initialServices={services}
      initialCourses={courses}
      initialResults={results}
      initialReviews={reviews}
      initialFaqs={faqs}
      initialSettings={siteSettings}
      initialErrors={errors}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminContent />
    </Suspense>
  );
}
