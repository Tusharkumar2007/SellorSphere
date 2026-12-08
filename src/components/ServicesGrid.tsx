"use client";

import { PreviewBanner } from "@/components/PreviewBanner";
import { FALLBACK_SERVICE_IMAGE, normalizePlatforms } from "@/lib/normalizers";
import { Service, SiteSettings } from "@/types/database";
import { ArrowRight, Layers, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface ServicesGridProps {
  services: Service[];
  siteSettings: SiteSettings;
  isPreviewMode: boolean;
  errorMessage?: string;
}

export function ServicesGrid({
  services,
  siteSettings,
  isPreviewMode,
  errorMessage,
}: ServicesGridProps) {
  const showPrices = siteSettings.show_service_prices;
  const sections = siteSettings.home_sections_content;
  const cleanWhatsapp =
    siteSettings.whatsapp_number.replace(/[^0-9]/g, "") || "918586950386";
  const generalServiceMsg = (
    siteSettings.whatsapp_service_message ||
    `Hi ${siteSettings.brand_name}! I would like to enquire about your marketplace services.`
  )
    .replace(/\{service\}/g, "Marketplace Services")
    .replace(/\s*\(?\{price\}\)?/g, "");
  const whatsappHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    generalServiceMsg
  )}`;

  return (
    <div>
      {/* Header Section — Pure White */}
      <section className="border-b border-[#E5E0D8] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-end lg:px-8 lg:py-16">
          <div className="space-y-4">
            <span className="inline-block rounded-full bg-[#F5F1EB] px-4 py-1.5 text-xs font-semibold tracking-wide text-[#1B4332]">
              Managed E-Commerce Solutions
            </span>
            <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-[#1F2933] sm:text-4xl lg:text-5xl">
              {sections.services_title}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#52606D]">
              {sections.services_subtitle} Explore full deliverable breakdowns
              across Amazon, Flipkart, Meesho, Myntra, Nykaa, and Shopsy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
            >
              <MessageCircle className="h-4 w-4" />
              Request Custom Proposal
            </a>
            <Link
              href="/workshops"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#1B4332] bg-white px-6 py-3 text-sm font-semibold text-[#1B4332] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5F1EB]"
            >
              {siteSettings.hero_secondary_cta_text}
            </Link>
          </div>
        </div>
      </section>

      {/* Services Catalog Section — Warm Beige */}
      <section className="bg-[#F5F1EB]">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          {isPreviewMode && <PreviewBanner entityName="services" />}

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Unable to load live services: {errorMessage}
            </div>
          )}

          {services.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D9D4CC] bg-white px-6 py-16 text-center">
              <Layers className="h-10 w-10 text-[#1B4332]" />
              <h2 className="mt-3 text-base font-semibold text-[#1F2933]">
                No active services found
              </h2>
              <p className="mt-1 text-xs text-[#52606D]">
                Active services added in the Admin Portal will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => {
                const safePlatforms = normalizePlatforms(service.platforms);

                return (
                  <Link
                    key={service.id}
                    href={`/services/${service.id}`}
                    className="group flex aspect-square cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#E5E0D8] bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#1B4332]/40 hover:shadow-xl"
                  >
                    <div className="relative h-[42%] w-full shrink-0 overflow-hidden bg-[#F5F1EB] sm:h-[44%]">
                      <Image
                        src={service.image_url || FALLBACK_SERVICE_IMAGE}
                        alt={service.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                      <div className="space-y-2">
                        {showPrices && service.price_label && (
                          <span className="inline-block rounded-full bg-[#F5F1EB] px-3 py-0.5 text-xs font-semibold text-[#1B4332]">
                            {service.price_label}
                          </span>
                        )}

                        <h2 className="line-clamp-1 text-lg font-bold leading-snug text-[#1F2933] sm:text-xl">
                          {service.title}
                        </h2>

                        <p className="line-clamp-2 text-xs leading-relaxed text-[#52606D] sm:text-sm">
                          {service.description}
                        </p>

                        {safePlatforms.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {safePlatforms.slice(0, 4).map((platform) => (
                              <span
                                key={platform}
                                className="rounded-md bg-[#F5F1EB] px-2 py-0.5 text-[11px] font-medium text-[#1F2933]"
                              >
                                {platform}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[#E5E0D8] pt-3 text-sm font-semibold text-[#1B4332]">
                        <span>Explore Sub-Services</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
