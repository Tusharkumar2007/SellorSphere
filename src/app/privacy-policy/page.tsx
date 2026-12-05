import { LegalPolicyView } from "@/components/LegalPolicyView";
import { getSiteSettings } from "@/lib/data";
import { connection } from "next/server";
import { Suspense } from "react";

async function PrivacyPolicyContent() {
  await connection();
  const settings = await getSiteSettings();

  return (
    <LegalPolicyView
      badge="Legal & Privacy"
      title="Privacy Policy"
      subtitle={`How ${settings.brand_name} collects, protects, and uses your data.`}
      content={settings.privacy_policy_content}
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

export default function PrivacyPolicyPage() {
  return (
    <Suspense fallback={<LegalSkeleton />}>
      <PrivacyPolicyContent />
    </Suspense>
  );
}
