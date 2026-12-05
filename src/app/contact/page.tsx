import { getSiteSettings } from "@/lib/data";
import {
  ArrowLeft,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

async function ContactContent() {
  await connection();
  const settings = await getSiteSettings();
  const cleanWhatsapp =
    settings.whatsapp_number.replace(/[^0-9]/g, "") || "918586950386";
  const whatsappHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    `Hi ${settings.brand_name}! I would like to connect with your support team.`
  )}`;

  return (
    <div>
      {/* Header — Pure White */}
      <section className="border-b border-[#E5E0D8] bg-white">
        <div className="mx-auto max-w-5xl space-y-4 px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <Link
            href="/"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E5E0D8] bg-[#F5F1EB] px-4 py-1.5 text-xs font-semibold text-[#1F2933] transition-colors hover:border-[#1B4332] hover:text-[#1B4332]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <div className="space-y-2 pt-2">
            <span className="inline-block rounded-full bg-[#F5F1EB] px-3.5 py-1 text-xs font-semibold text-[#1B4332]">
              Contact Us
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-[#1F2933] sm:text-4xl">
              Get in Touch with {settings.brand_name}
            </h1>
            <p className="max-w-2xl text-sm text-[#52606D] sm:text-base">
              Reach our Indian marketplace specialists for service enquiries,
              workshop support, or billing assistance.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Cards — Warm Beige */}
      <section className="bg-[#F5F1EB] py-12 sm:py-14">
        <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-3xl border border-[#E5E0D8] bg-white p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1B4332] text-white">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-[#1F2933]">
                Email Support
              </h2>
              <p className="mt-1 text-xs text-[#52606D]">
                For workshop invoices, refund requests, and onboarding queries
              </p>
              <a
                href={`mailto:${settings.contact_email}`}
                className="mt-3 inline-block cursor-pointer text-sm font-semibold text-[#1B4332] hover:underline"
              >
                {settings.contact_email}
              </a>
            </div>

            <div className="rounded-3xl border border-[#E5E0D8] bg-white p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1B4332] text-white">
                <Phone className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-[#1F2933]">
                Phone Support
              </h2>
              <p className="mt-1 text-xs text-[#52606D]">
                Speak directly with our seller support desk
              </p>
              <a
                href={`tel:${settings.contact_phone.replace(/\s+/g, "")}`}
                className="mt-3 inline-block cursor-pointer text-sm font-semibold text-[#1B4332] hover:underline"
              >
                {settings.contact_phone}
              </a>
            </div>

            <div className="rounded-3xl border border-[#E5E0D8] bg-white p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1B4332] text-white">
                <MapPin className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-[#1F2933]">
                Operational Address
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#52606D]">
                {settings.operational_address}
              </p>
            </div>

            <div className="rounded-3xl border border-[#E5E0D8] bg-white p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1B4332] text-white">
                <Clock className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-[#1F2933]">
                Business Hours
              </h2>
              <p className="mt-2 text-sm font-semibold text-[#1F2933]">
                Mon–Sat, 10 AM – 7 PM IST
              </p>
              <p className="mt-1 text-xs text-[#52606D]">
                Closed on Sundays &amp; public holidays
              </p>
            </div>
          </div>

          {/* Direct WhatsApp CTA Card */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#E5E0D8] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#1F2933]">
                Need an immediate response?
              </h2>
              <p className="text-sm text-[#52606D]">
                Start a direct 1-on-1 chat with our team on WhatsApp.
              </p>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function ContactSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-14 sm:px-6 lg:px-8 animate-pulse">
      <div className="h-24 rounded-3xl bg-[#F5F1EB]" />
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="h-44 rounded-3xl bg-[#F5F1EB]" />
        <div className="h-44 rounded-3xl bg-[#F5F1EB]" />
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<ContactSkeleton />}>
      <ContactContent />
    </Suspense>
  );
}
