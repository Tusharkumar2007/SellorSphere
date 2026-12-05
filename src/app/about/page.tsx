import { LegalPolicyView } from "@/components/LegalPolicyView";
import { getSiteSettings } from "@/lib/data";
import { connection } from "next/server";
import { Suspense } from "react";

async function AboutContent() {
  await connection();
  const settings = await getSiteSettings();

  return (
    <LegalPolicyView
      badge="About Us"
      title={`About ${settings.brand_name}`}
      subtitle="Empowering Indian brands with managed marketplace execution and practical seller education."
      content={settings.about_us_content}
      brandName={settings.brand_name}
    />
  );
}

function LegalSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-14 sm:px-6 lg:px-8 animate-pulse">
      <div className="h-24 rounded-3xl bg-[#F5F1EB]" />
      <div className="h-80 rounded-3xl bg-[#F5F1EB]" />
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<LegalSkeleton />}>
      <AboutContent />
    </Suspense>
  );
}
