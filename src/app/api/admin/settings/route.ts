import { requireAdminAccess } from "@/lib/admin-auth";
import { normalizeHeroStats } from "@/lib/normalizers";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

function revalidateSitePaths() {
  revalidateTag("site-settings", { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/");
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
        String(body.brand_name ?? "SellorSphere").trim() || "SellorSphere",
      logo_url: String(body.logo_url ?? "").trim(),
      contact_email: String(body.contact_email ?? "").trim(),
      contact_phone: String(body.contact_phone ?? "").trim(),
      whatsapp_number: String(body.whatsapp_number ?? "").replace(/[^0-9]/g, ""),
      instagram_url: String(body.instagram_url ?? "").trim(),
      youtube_url: String(body.youtube_url ?? "").trim(),
      facebook_url: String(body.facebook_url ?? "").trim(),
      show_service_prices: Boolean(body.show_service_prices),
      hero_stats: normalizeHeroStats(body.hero_stats),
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
      return NextResponse.json({ settings: data });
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
    return NextResponse.json({ settings: data });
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
