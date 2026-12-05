import { ProfileDashboard } from "@/components/ProfileDashboard";
import { getCurrentUserProfile, getUserEnrollments } from "@/lib/data";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function ProfileContent() {
  const userProfile = await getCurrentUserProfile();

  if (!userProfile) {
    redirect("/auth?next=/profile");
  }

  const { enrollments, errorMessage } = await getUserEnrollments(userProfile.id);

  return (
    <ProfileDashboard
      profile={userProfile}
      enrollments={enrollments}
      errorMessage={errorMessage}
    />
  );
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-pulse">
      <div className="h-32 rounded-3xl border border-slate-800 bg-slate-900/80" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 rounded-2xl border border-slate-800 bg-slate-900/80" />
        <div className="h-72 rounded-2xl border border-slate-800 bg-slate-900/80" />
      </div>
      <div className="h-64 rounded-2xl border border-slate-800 bg-slate-900/80" />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}
