import {
  Course,
  FaqItem,
  HeroStatItem,
  ResultItem,
  ReviewItem,
  Service,
  SubServiceItem,
} from "@/types/database";

export const FALLBACK_SERVICE_IMAGE =
  "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80";

export const FALLBACK_COURSE_IMAGE =
  "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80";

export const FALLBACK_RESULT_IMAGE =
  "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80";

export function normalizePlatforms(platforms: unknown): string[] {
  if (Array.isArray(platforms)) {
    return platforms.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof platforms === "string") {
    const trimmed = platforms.trim();
    if (!trimmed) return [];

    const cleaned =
      trimmed.startsWith("{") && trimmed.endsWith("}")
        ? trimmed.slice(1, -1)
        : trimmed;

    return cleaned
      .split(",")
      .map((item) => item.replace(/^"(.*)"$/, "$1").trim())
      .filter(Boolean);
  }

  return [];
}

export function normalizeSubServices(raw: unknown): SubServiceItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        return {
          title: typeof record.title === "string" ? record.title : "",
          detail: typeof record.detail === "string" ? record.detail : "",
        };
      }
      return null;
    })
    .filter((item): item is SubServiceItem => Boolean(item && item.title));
}

export function normalizeService(row: Record<string, unknown>): Service {
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    platforms: normalizePlatforms(row.platforms),
    price_label: String(row.price_label ?? ""),
    image_url:
      typeof row.image_url === "string" && row.image_url.trim()
        ? row.image_url
        : FALLBACK_SERVICE_IMAGE,
    sub_services: normalizeSubServices(row.sub_services),
    is_highlight: Boolean(row.is_highlight),
    is_active: row.is_active !== false,
    display_order:
      typeof row.display_order === "number" ? row.display_order : 0,
    created_at: String(row.created_at ?? ""),
  };
}

export function normalizeCourse(row: Record<string, unknown>): Course {
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    type: String(row.type ?? "workshop"),
    price: typeof row.price === "number" ? row.price : Number(row.price ?? 0),
    image_url:
      typeof row.image_url === "string" && row.image_url.trim()
        ? row.image_url
        : FALLBACK_COURSE_IMAGE,
    access_link:
      typeof row.access_link === "string" && row.access_link.trim()
        ? row.access_link
        : null,
    display_order:
      typeof row.display_order === "number" ? row.display_order : 0,
    is_active: row.is_active !== false,
    created_at: String(row.created_at ?? ""),
  };
}

export function normalizeResult(row: Record<string, unknown>): ResultItem {
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    image_url:
      typeof row.image_url === "string" && row.image_url.trim()
        ? row.image_url
        : FALLBACK_RESULT_IMAGE,
    display_order:
      typeof row.display_order === "number" ? row.display_order : 0,
    is_active: row.is_active !== false,
    created_at: String(row.created_at ?? ""),
  };
}

export function normalizeReview(row: Record<string, unknown>): ReviewItem {
  const rawRating =
    typeof row.rating === "number" ? row.rating : Number(row.rating ?? 5);
  return {
    id: String(row.id ?? ""),
    reviewer_name: String(row.reviewer_name ?? ""),
    business_name:
      typeof row.business_name === "string" && row.business_name.trim()
        ? row.business_name.trim()
        : null,
    rating: Math.min(5, Math.max(1, Math.round(rawRating || 5))),
    comment: String(row.comment ?? ""),
    is_approved: row.is_approved !== false,
    created_at: String(row.created_at ?? ""),
  };
}

export function normalizeFaq(row: Record<string, unknown>): FaqItem {
  return {
    id: String(row.id ?? ""),
    question: String(row.question ?? ""),
    answer: String(row.answer ?? ""),
    display_order:
      typeof row.display_order === "number" ? row.display_order : 0,
    is_active: row.is_active !== false,
    created_at: String(row.created_at ?? ""),
  };
}

export function normalizeHeroStats(raw: unknown): HeroStatItem[] {
  let source = raw;
  if (typeof source === "string") {
    try {
      source = JSON.parse(source);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(source)) return [];

  return source
    .map((item) => {
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        return {
          value: typeof record.value === "string" ? record.value.trim() : "",
          label: typeof record.label === "string" ? record.label.trim() : "",
        };
      }
      return null;
    })
    .filter((item): item is HeroStatItem =>
      Boolean(item && (item.value || item.label))
    );
}
