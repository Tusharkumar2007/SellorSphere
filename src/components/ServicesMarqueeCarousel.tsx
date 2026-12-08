"use client";

import { FALLBACK_SERVICE_IMAGE, normalizePlatforms } from "@/lib/normalizers";
import { Service } from "@/types/database";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  MouseEvent as ReactMouseEvent,
  useEffect,
  useMemo,
  useRef,
} from "react";

interface ServicesMarqueeCarouselProps {
  services: Service[];
  showServicePrices: boolean;
}

const CAROUSEL_SPEED_PX_PER_SEC = 48;

export function ServicesMarqueeCarousel({
  services,
  showServicePrices,
}: ServicesMarqueeCarouselProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mainTrackRef = useRef<HTMLDivElement | null>(null);
  const trackWrapperRef = useRef<HTMLDivElement | null>(null);

  const initializedRef = useRef(false);
  const offsetRef = useRef(0);
  const isPausedRef = useRef(false);
  // direction: -1 = right-to-left (default), 1 = left-to-right (left 35% hover)
  const targetDirectionRef = useRef<-1 | 1>(-1);
  const currentVelocityRef = useRef(CAROUSEL_SPEED_PX_PER_SEC);

  const count = services.length;

  // Build enough items inside a single unit track so each 1x loop exceeds viewport width
  const unitItems = useMemo(() => {
    if (count === 0) return [];
    const repeat = count >= 4 ? 1 : Math.ceil(4 / count);
    const items: { service: Service; itemKey: string }[] = [];
    for (let r = 0; r < repeat; r += 1) {
      services.forEach((service) => {
        items.push({
          service,
          itemKey: `${r}-${service.id}`,
        });
      });
    }
    return items;
  }, [count, services]);

  // Smooth infinite bidirectional RAF marquee loop (pauses only while hovering a card)
  useEffect(() => {
    if (count === 0) return;

    initializedRef.current = false;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (!isPausedRef.current && mainTrackRef.current && trackWrapperRef.current) {
        const trackWidth = mainTrackRef.current.offsetWidth;
        if (trackWidth > 0) {
          if (!initializedRef.current) {
            offsetRef.current = trackWidth;
            initializedRef.current = true;
          }

          // direction -1 shifts content leftward (positive offset delta)
          // direction  1 shifts content rightward (negative offset delta)
          const targetVelocity =
            targetDirectionRef.current === -1
              ? CAROUSEL_SPEED_PX_PER_SEC
              : -CAROUSEL_SPEED_PX_PER_SEC;

          currentVelocityRef.current +=
            (targetVelocity - currentVelocityRef.current) * Math.min(1, dt * 8);

          offsetRef.current += currentVelocityRef.current * dt;

          if (offsetRef.current >= 2 * trackWidth) {
            offsetRef.current -= trackWidth;
          } else if (offsetRef.current < trackWidth) {
            offsetRef.current += trackWidth;
          }

          trackWrapperRef.current.style.transform = `translate3d(-${offsetRef.current.toFixed(
            2
          )}px, 0, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [count]);

  const handleContainerMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;

    const relX = (e.clientX - rect.left) / rect.width;
    if (relX <= 0.35) {
      targetDirectionRef.current = 1;
    } else if (relX >= 0.65) {
      targetDirectionRef.current = -1;
    }
  };

  const handleContainerMouseLeave = () => {
    isPausedRef.current = false;
    targetDirectionRef.current = -1;
  };

  const renderCard = (
    service: Service,
    copyPrefix: string,
    itemKey: string
  ) => {
    const safePlatforms = normalizePlatforms(service.platforms);

    return (
      <Link
        key={`${copyPrefix}-${itemKey}`}
        href={`/services/${service.id}`}
        onMouseEnter={() => {
          isPausedRef.current = true;
        }}
        onMouseLeave={() => {
          isPausedRef.current = false;
        }}
        className="group flex h-[300px] w-[300px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-3xl border border-[#E5E0D8] bg-white transition-all duration-300 hover:-translate-y-2 hover:border-[#1B4332] hover:shadow-xl hover:ring-2 hover:ring-[#1B4332]/15 sm:h-[340px] sm:w-[340px]"
      >
        <div className="relative h-[126px] w-full shrink-0 overflow-hidden bg-[#F5F1EB] sm:h-[145px]">
          <Image
            src={service.image_url || FALLBACK_SERVICE_IMAGE}
            alt={service.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>

        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div className="space-y-1.5">
            {showServicePrices && service.price_label && (
              <span className="inline-block rounded-full bg-[#F5F1EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B4332]">
                {service.price_label}
              </span>
            )}

            <h3 className="line-clamp-1 text-base font-bold leading-snug text-[#1F2933] sm:text-lg">
              {service.title}
            </h3>

            <p className="line-clamp-2 text-xs leading-relaxed text-[#52606D]">
              {service.description}
            </p>

            {safePlatforms.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-0.5">
                {safePlatforms.slice(0, 4).map((platform) => (
                  <span
                    key={platform}
                    className="rounded-md bg-[#F5F1EB] px-2 py-0.5 text-[10px] font-medium text-[#1F2933]"
                  >
                    {platform}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-[#E5E0D8] pt-2.5 text-xs font-semibold text-[#1B4332] sm:text-sm">
            <span>Explore Sub-Services</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </div>
        </div>
      </Link>
    );
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleContainerMouseMove}
      onMouseLeave={handleContainerMouseLeave}
      className="overflow-hidden py-4"
    >
      <div ref={trackWrapperRef} className="flex w-max will-change-transform">
        {/* Left buffer track for seamless left-to-right rolling */}
        <div className="flex shrink-0 gap-6 pr-6" aria-hidden="true">
          {unitItems.map((item) =>
            renderCard(item.service, "left", item.itemKey)
          )}
        </div>

        {/* Main measured track */}
        <div ref={mainTrackRef} className="flex shrink-0 gap-6 pr-6">
          {unitItems.map((item) =>
            renderCard(item.service, "main", item.itemKey)
          )}
        </div>

        {/* Right buffer track for seamless right-to-left rolling */}
        <div className="flex shrink-0 gap-6 pr-6" aria-hidden="true">
          {unitItems.map((item) =>
            renderCard(item.service, "right", item.itemKey)
          )}
        </div>
      </div>
    </div>
  );
}
