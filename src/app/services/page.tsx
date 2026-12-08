import { ServicesGrid } from "@/components/ServicesGrid";
import { getActiveServices, getSiteSettings } from "@/lib/data";
import { connection } from "next/server";
import { Suspense } from "react";

async function ServicesContent() {
  await connection();
  const [{ services, isPreviewMode, errorMessage }, siteSettings] =
    await Promise.all([getActiveServices(), getSiteSettings()]);

  return (
    <ServicesGrid
      services={services}
      siteSettings={siteSettings}
      isPreviewMode={isPreviewMode}
      errorMessage={errorMessage}
    />
  );
}

function ServicesSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 animate-pulse">
      <div className="h-40 rounded-3xl bg-[#F5F1EB]" />
      <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-96 rounded-3xl bg-[#F5F1EB]" />
        <div className="h-96 rounded-3xl bg-[#F5F1EB]" />
        <div className="h-96 rounded-3xl bg-[#F5F1EB]" />
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<ServicesSkeleton />}>
      <ServicesContent />
    </Suspense>
  );
}
