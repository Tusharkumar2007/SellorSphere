import { ResetPasswordCard } from "@/components/ResetPasswordCard";
import { Suspense } from "react";

interface ResetPasswordPageProps {
  searchParams: Promise<{ code?: string }>;
}

async function ResetPasswordContent({ searchParams }: ResetPasswordPageProps) {
  const params = await searchParams;
  return <ResetPasswordCard code={params.code} />;
}

function ResetPasswordSkeleton() {
  return (
    <div className="bg-[#F5F1EB] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto h-96 w-full max-w-md animate-pulse rounded-3xl border border-[#E5E0D8] bg-white" />
    </div>
  );
}

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <Suspense fallback={<ResetPasswordSkeleton />}>
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}
