import { AuthSplitView } from "@/components/AuthSplitView";
import { getCurrentUserProfile } from "@/lib/data";
import { redirect } from "next/navigation";
import { Suspense } from "react";

interface AuthPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

async function AuthContent({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  const nextPath = params.next?.startsWith("/") ? params.next : "/";

  const userProfile = await getCurrentUserProfile();
  if (userProfile) {
    redirect(nextPath);
  }

  return <AuthSplitView nextPath={nextPath} initialError={params.error} />;
}

function AuthSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-pulse">
      <div className="h-24 rounded-2xl bg-slate-900/60" />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-96 rounded-3xl border border-slate-800 bg-slate-900/80" />
        <div className="h-96 rounded-3xl border border-slate-800 bg-slate-900/80" />
      </div>
    </div>
  );
}

export default function AuthPage({ searchParams }: AuthPageProps) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <AuthContent searchParams={searchParams} />
    </Suspense>
  );
}
