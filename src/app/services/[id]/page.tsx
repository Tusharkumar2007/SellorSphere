import { PreviewBanner } from "@/components/PreviewBanner";
import {
  FALLBACK_SERVICE_IMAGE,
  getServiceById,
  getSiteSettings,
} from "@/lib/data";
import { normalizePlatforms } from "@/lib/normalizers";
import { ArrowLeft, CheckCircle2, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

interface ServiceDetailPageProps {
  params: Promise<{ id: string }>;
}

async function ServiceDetailContent({ params }: ServiceDetailPageProps) {
  await connection();
  const { id } = await params;
  const [{ service, isPreviewMode, errorMessage }, siteSettings] =
    await Promise.all([getServiceById(id), getSiteSettings()]);

  if (!service && !errorMessage) {
    notFound();
  }

  if (!service) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B4332] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Services
        </Link>
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          Unable to load service details: {errorMessage}
        </div>
      </div>
    );
  }

  const cleanWhatsapp =
    siteSettings.whatsapp_number.replace(/[^0-9]/g, "") || "918586950386";
  const safePlatforms = normalizePlatforms(service.platforms);
  const safeSubServices = Array.isArray(service.sub_services)
    ? service.sub_services
    : [];
  const showPrices = siteSettings.show_service_prices;
  const serviceTemplate =
    siteSettings.whatsapp_service_message?.trim() ||
    `Hi ${siteSettings.brand_name}! I would like to enquire about your service: {service}.`;
  let resolvedServiceMessage = serviceTemplate.includes("{service}")
    ? serviceTemplate.replace(/\{service\}/g, service.title)
    : `${serviceTemplate} (${service.title})`;
  if (showPrices && service.price_label) {
    resolvedServiceMessage = resolvedServiceMessage.includes("{price}")
      ? resolvedServiceMessage.replace(/\{price\}/g, service.price_label)
      : `${resolvedServiceMessage} (${service.price_label})`;
  } else {
    resolvedServiceMessage = resolvedServiceMessage.replace(/\s*\(?\{price\}\)?/g, "");
  }
  const whatsappHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    resolvedServiceMessage
  )}`;

  return (
    <div>
      {/* Top Banner Section — Pure White */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/services"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E5E0D8] bg-[#F5F1EB] px-4 py-2 text-xs font-semibold text-[#1F2933] transition-all duration-200 hover:border-[#1B4332] hover:text-[#1B4332]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Services
            </Link>

            {showPrices && service.price_label && (
              <span className="rounded-full bg-[#1B4332] px-4 py-1.5 text-xs font-semibold text-white">
                {service.price_label}
              </span>
            )}
          </div>

          {isPreviewMode && <PreviewBanner entityName="service details" />}

          {/* Large Cover Banner */}
          <div className="relative aspect-[21/9] w-full overflow-hidden rounded-3xl border border-[#E5E0D8] bg-[#F5F1EB]">
            <Image
              src={service.image_url || FALLBACK_SERVICE_IMAGE}
              alt={service.title}
              fill
              className="object-cover"
              priority
            />
          </div>

          {/* Service Title, Summary, Supported Marketplaces & Primary CTA */}
          <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
            <div className="space-y-4">
              <h1 className="text-3xl font-bold tracking-tight text-[#1F2933] sm:text-4xl">
                {service.title}
              </h1>
              <p className="text-base leading-relaxed text-[#52606D]">
                {service.description}
              </p>

              {safePlatforms.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-[#52606D]">
                    Marketplaces:
                  </span>
                  {safePlatforms.map((platform) => (
                    <span
                      key={platform}
                      className="rounded-full bg-[#F5F1EB] px-3.5 py-1 text-xs font-semibold text-[#1F2933]"
                    >
                      {platform}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 rounded-3xl border border-[#E5E0D8] bg-[#F5F1EB] p-6">
              {showPrices && service.price_label ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#52606D]">
                    Investment
                  </p>
                  <p className="text-2xl font-bold text-[#1F2933]">
                    {service.price_label}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#52606D]">
                    Custom Quote
                  </p>
                  <p className="text-lg font-bold text-[#1F2933]">
                    Get a tailored proposal for your brand
                  </p>
                </>
              )}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B4332] px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Sub-Services Grid — Warm Beige */}
      <section className="border-t border-[#E5E0D8] bg-[#F5F1EB]">
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1B4332]">
              Included Deliverables
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[#1F2933] sm:text-3xl">
              What&apos;s Covered in This Service
            </h2>
          </div>

          {safeSubServices.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E0D8] bg-white p-8 text-center text-sm text-[#52606D]">
              Detailed scope is customized to your catalog size. Reach out on
              WhatsApp for a tailored deliverable sheet.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {safeSubServices.map((sub, index) => (
                <article
                  key={`${sub.title}-${index}`}
                  className="rounded-2xl border border-[#E5E0D8] bg-white p-6"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1B4332] text-white">
                      <CheckCircle2 className="h-4.5 w-4.5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-[#1F2933]">
                        {sub.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#52606D]">
                        {sub.detail}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:p-8">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#1F2933]">
                Ready to get started with {service.title}?
              </h3>
              <p className="text-sm text-[#52606D]">
                Chat with our onboarding team directly on WhatsApp for timelines
                and catalog requirements.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/services"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D9D4CC] px-5 py-3 text-sm font-semibold text-[#1F2933] transition-colors duration-200 hover:bg-[#F5F1EB]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Services
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ServiceDetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 lg:px-8 animate-pulse">
      <div className="h-8 w-40 rounded-full bg-[#F5F1EB]" />
      <div className="aspect-[21/9] w-full rounded-3xl bg-[#F5F1EB]" />
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="h-36 rounded-2xl bg-[#F5F1EB]" />
        <div className="h-36 rounded-2xl bg-[#F5F1EB]" />
      </div>
    </div>
  );
}

export default function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  return (
    <Suspense fallback={<ServiceDetailSkeleton />}>
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}
