import { ShoppingBag } from "lucide-react";
import Image from "next/image";

interface BrandMarkProps {
  inverted?: boolean;
  brandName?: string;
  logoUrl?: string;
}

export function BrandMark({
  inverted = false,
  brandName = "SellorSphere",
  logoUrl = "",
}: BrandMarkProps) {
  const cleanLogo = logoUrl.trim();
  const cleanName = brandName.trim() || "SellorSphere";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {cleanLogo ? (
        <div
          className={`relative h-9 w-9 shrink-0 overflow-hidden rounded-xl ${
            inverted
              ? "bg-white ring-1 ring-white/30"
              : "bg-white ring-1 ring-[#E5E0D8]"
          }`}
        >
          <Image
            src={cleanLogo}
            alt={cleanName}
            fill
            className="object-contain p-0.5"
          />
        </div>
      ) : (
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            inverted ? "bg-white text-[#1B4332]" : "bg-[#1B4332] text-white"
          }`}
        >
          <ShoppingBag className="h-4.5 w-4.5 stroke-[2.1]" />
        </div>
      )}
      <div className="flex flex-col leading-none">
        <span
          className={`text-lg font-bold tracking-tight ${
            inverted ? "text-white" : "text-[#1F2933]"
          }`}
        >
          {cleanName}
        </span>
        <span
          className={`text-[10px] font-medium uppercase tracking-[0.18em] ${
            inverted ? "text-white/75" : "text-[#52606D]"
          }`}
        >
          India E-Commerce
        </span>
      </div>
    </div>
  );
}
