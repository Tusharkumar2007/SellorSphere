import { requireAdminAccess } from "@/lib/admin-auth";
import {
  DEFAULT_SITE_SETTINGS,
  fetchAdminSiteSettings,
  mapSiteSettingsRow,
} from "@/lib/data";
import {
  normalizeHeroStats,
  normalizeHomeSectionsContent,
  normalizePositiveInt,
} from "@/lib/normalizers";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { settings, error } = await fetchAdminSiteSettings(auth.db);
  if (error) {
    return NextResponse.json({ error }, { status: 500 });
  }

  return NextResponse.json({ settings });
}

function revalidateSitePaths() {
  revalidateTag("site-settings", { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/workshops");
  revalidatePath("/services/[id]", "page");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/privacy-policy");
  revalidatePath("/terms");
  revalidatePath("/refund-policy");
  revalidatePath("/admin");
}

export async function PATCH(request: Request) {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const payload = {
      brand_name:
        String(body.brand_name ?? "Kivanto").trim() || "Kivanto",
      logo_url: String(body.logo_url ?? "").trim(),
      contact_email: String(body.contact_email ?? "").trim(),
      contact_phone: String(body.contact_phone ?? "").trim(),
      whatsapp_number: String(body.whatsapp_number ?? "").replace(/[^0-9]/g, ""),
      whatsapp_default_message:
        String(body.whatsapp_default_message ?? "").trim() ||
        DEFAULT_SITE_SETTINGS.whatsapp_default_message,
      whatsapp_service_message:
        String(body.whatsapp_service_message ?? "").trim() ||
        DEFAULT_SITE_SETTINGS.whatsapp_service_message,
      whatsapp_workshop_message:
        String(body.whatsapp_workshop_message ?? "").trim() ||
        DEFAULT_SITE_SETTINGS.whatsapp_workshop_message,
      instagram_url: String(body.instagram_url ?? "").trim(),
      youtube_url: String(body.youtube_url ?? "").trim(),
      facebook_url: String(body.facebook_url ?? "").trim(),
      show_service_prices: Boolean(body.show_service_prices),
      hero_stats: normalizeHeroStats(body.hero_stats),
      hero_title:
        String(body.hero_title ?? "").trim() || DEFAULT_SITE_SETTINGS.hero_title,
      hero_title_size_desktop: normalizePositiveInt(
        body.hero_title_size_desktop,
        DEFAULT_SITE_SETTINGS.hero_title_size_desktop,
        16,
        120
      ),
      hero_title_size_mobile: normalizePositiveInt(
        body.hero_title_size_mobile,
        DEFAULT_SITE_SETTINGS.hero_title_size_mobile,
        14,
        80
      ),
      hero_subtitle:
        String(body.hero_subtitle ?? "").trim() ||
        DEFAULT_SITE_SETTINGS.hero_subtitle,
      hero_primary_cta_text:
        String(body.hero_primary_cta_text ?? "").trim() ||
        DEFAULT_SITE_SETTINGS.hero_primary_cta_text,
      hero_secondary_cta_text:
        String(body.hero_secondary_cta_text ?? "").trim() ||
        DEFAULT_SITE_SETTINGS.hero_secondary_cta_text,
      hero_tertiary_cta_text:
        String(body.hero_tertiary_cta_text ?? "").trim() ||
        DEFAULT_SITE_SETTINGS.hero_tertiary_cta_text,
      hero_image_url:
        String(body.hero_image_url ?? "").trim() ||
        DEFAULT_SITE_SETTINGS.hero_image_url,
      home_sections_content: normalizeHomeSectionsContent(
        body.home_sections_content,
        DEFAULT_SITE_SETTINGS.home_sections_content
      ),
      operational_address: String(body.operational_address ?? "").trim(),
      about_us_content: String(body.about_us_content ?? "").trim(),
      privacy_policy_content: String(body.privacy_policy_content ?? "").trim(),
      terms_content: String(body.terms_content ?? "").trim(),
      refund_policy_content: String(body.refund_policy_content ?? "").trim(),
      updated_at: new Date().toISOString(),
    };

    const targetId = body.id ?? 1;

    const { data: existing } = await auth.db
      .from("site_settings")
      .select("id")
      .limit(1)
      .maybeSingle();

    const rowId = existing?.id ?? targetId;

    if (existing) {
      const { data, error } = await auth.db
        .from("site_settings")
        .update(payload)
        .eq("id", rowId)
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      revalidateSitePaths();
      return NextResponse.json({
        settings: mapSiteSettingsRow(data as Record<string, unknown>),
      });
    }

    const { data, error } = await auth.db
      .from("site_settings")
      .insert({ id: 1, ...payload })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateSitePaths();
    return NextResponse.json({
      settings: mapSiteSettingsRow(data as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update site settings.",
      },
      { status: 500 }
    );
  }
}
