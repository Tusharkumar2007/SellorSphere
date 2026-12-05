import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

interface LegalPolicyViewProps {
  badge: string;
  title: string;
  subtitle?: string;
  content: string;
  brandName: string;
}

export function LegalPolicyView({
  badge,
  title,
  subtitle,
  content,
  brandName,
}: LegalPolicyViewProps) {
  return (
    <div>
      {/* Header — Pure White */}
      <section className="border-b border-[#E5E0D8] bg-white">
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <Link
            href="/"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E5E0D8] bg-[#F5F1EB] px-4 py-1.5 text-xs font-semibold text-[#1F2933] transition-colors hover:border-[#1B4332] hover:text-[#1B4332]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <div className="space-y-2 pt-2">
            <span className="inline-block rounded-full bg-[#F5F1EB] px-3.5 py-1 text-xs font-semibold text-[#1B4332]">
              {badge}
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-[#1F2933] sm:text-4xl">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-[#52606D] sm:text-base">{subtitle}</p>
            )}
          </div>
        </div>
      </section>

      {/* Body — Warm Beige Backdrop with Pure White Card */}
      <section className="bg-[#F5F1EB] py-12 sm:py-14">
        <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
          <article className="rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:p-10">
            <div className="whitespace-pre-line text-sm leading-relaxed text-[#52606D] sm:text-base sm:leading-7">
              {content}
            </div>
          </article>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E0D8] bg-white px-6 py-4 text-xs text-[#52606D]">
            <span>
              Questions about {brandName}? Reach our team directly.
            </span>
            <Link
              href="/contact"
              className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#1B4332] hover:underline"
            >
              Contact Support
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
