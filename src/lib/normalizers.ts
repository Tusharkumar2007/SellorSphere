import {
  Course,
  FaqItem,
  HeroStatItem,
  HomeSectionsContent,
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

function extractPlatformTokens(value: unknown): string[] {
  if (value === null || value === undefined) return [];

  if (Array.isArray(value)) {
    return value.flatMap((item) => extractPlatformTokens(item));
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];

    // Handle JSON array strings such as '["Amazon","Flipkart"]' or '["[]"]' or '[]'
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        return extractPlatformTokens(parsed);
      } catch {
        const inner = trimmed.slice(1, -1).trim();
        if (!inner) return [];
        return extractPlatformTokens(inner);
      }
    }

    // Handle PostgreSQL array literals such as '{Amazon,"Flipkart India"}'
    const withoutBraces =
      trimmed.startsWith("{") && trimmed.endsWith("}")
        ? trimmed.slice(1, -1).trim()
        : trimmed;
    if (!withoutBraces) return [];

    return withoutBraces
      .split(",")
      .map((part) =>
        part
          .trim()
          .replace(/^["'\[\]{}]+|["'\[\]{}]+$/g, "")
          .trim()
      )
      .filter((token) => {
        if (!token) return false;
        const lower = token.toLowerCase();
        return (
          token !== "[]" &&
          token !== "{}" &&
          lower !== "null" &&
          lower !== "undefined"
        );
      });
  }

  return [];
}

export function normalizePlatforms(platforms: unknown): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const token of extractPlatformTokens(platforms)) {
    const key = token.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(token);
    }
  }

  return result;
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
    access_link: (() => {
      const candidate =
        (typeof row.access_link === "string" && row.access_link.trim()) ||
        (typeof row.whatsapp_link === "string" && row.whatsapp_link.trim()) ||
        (typeof row.group_link === "string" && row.group_link.trim()) ||
        "";
      if (!candidate) return null;
      return /^https?:\/\//i.test(candidate)
        ? candidate
        : `https://${candidate}`;
    })(),
    display_order:
      typeof row.display_order === "number" ? row.display_order : 0,
    is_active: row.is_active !== false,
    countdown_enabled: Boolean(row.countdown_enabled),
    countdown_target:
      typeof row.countdown_target === "string" && row.countdown_target.trim()
        ? row.countdown_target.trim()
        : null,
    countdown_show_days:
      row.countdown_show_days === undefined || row.countdown_show_days === null
        ? true
        : Boolean(row.countdown_show_days),
    countdown_show_hours:
      row.countdown_show_hours === undefined ||
      row.countdown_show_hours === null
        ? true
        : Boolean(row.countdown_show_hours),
    countdown_show_minutes:
      row.countdown_show_minutes === undefined ||
      row.countdown_show_minutes === null
        ? true
        : Boolean(row.countdown_show_minutes),
    countdown_show_seconds:
      row.countdown_show_seconds === undefined ||
      row.countdown_show_seconds === null
        ? true
        : Boolean(row.countdown_show_seconds),
    countdown_label:
      typeof row.countdown_label === "string" && row.countdown_label.trim()
        ? row.countdown_label.trim()
        : "left to start",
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

export function normalizePositiveInt(
  raw: unknown,
  fallback: number,
  min = 1,
  max = 200
): number {
  if (raw === null || raw === undefined || raw === "") return fallback;
  const num = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(num) || num < min) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function normalizeHomeSectionsContent(
  raw: unknown,
  defaults: HomeSectionsContent
): HomeSectionsContent {
  let source: unknown = raw;
  if (typeof source === "string") {
    try {
      source = JSON.parse(source);
    } catch {
      source = null;
    }
  }

  const record =
    source && typeof source === "object" && !Array.isArray(source)
      ? (source as Record<string, unknown>)
      : {};

  const pick = (key: keyof HomeSectionsContent): string => {
    const val = record[key];
    return typeof val === "string" && val.trim() ? val.trim() : defaults[key];
  };

  const pickOptionalUrl = (key: keyof HomeSectionsContent): string => {
    const val = record[key];
    return typeof val === "string" ? val.trim() : defaults[key];
  };

  return {
    services_title: pick("services_title"),
    services_subtitle: pick("services_subtitle"),
    services_banner_image_url: pickOptionalUrl("services_banner_image_url"),
    results_title: pick("results_title"),
    results_subtitle: pick("results_subtitle"),
    results_banner_image_url: pickOptionalUrl("results_banner_image_url"),
    workshops_title: pick("workshops_title"),
    workshops_banner_image_url: pickOptionalUrl("workshops_banner_image_url"),
    reviews_title: pick("reviews_title"),
    faqs_title: pick("faqs_title"),
  };
}
