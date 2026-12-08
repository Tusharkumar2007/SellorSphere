import { MessageCircle } from "lucide-react";

interface FloatingWhatsAppProps {
  whatsappNumber: string;
  defaultMessage?: string;
}

const FALLBACK_DEFAULT_MESSAGE =
  "Hi SellorSphere! I would like to learn more about your e-commerce services and workshops.";

export function FloatingWhatsApp({
  whatsappNumber,
  defaultMessage,
}: FloatingWhatsAppProps) {
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "") || "918586950386";
  const message = defaultMessage?.trim() || FALLBACK_DEFAULT_MESSAGE;
  const href = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
    message
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#1B4332] px-4 py-3 text-sm font-semibold text-white shadow-lg ring-2 ring-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#143326]"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}
