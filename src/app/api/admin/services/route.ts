import { requireAdminAccess } from "@/lib/admin-auth";
import { fetchAdminServices } from "@/lib/data";
import {
  normalizePlatforms,
  normalizeService,
  normalizeSubServices,
} from "@/lib/normalizers";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { services, error } = await fetchAdminServices(auth.db);
  if (error) {
    return NextResponse.json({ error }, { status: 500 });
  }

  return NextResponse.json({ services });
}

function revalidateServicePaths(id?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/services");
  if (id) revalidatePath(`/services/${id}`);
  revalidatePath("/services/[id]", "page");
  revalidatePath("/admin");
}

export async function POST(request: Request) {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const platformsArray = normalizePlatforms(body.platforms);
    const subServices = normalizeSubServices(body.sub_services);

    const basePayload = {
      title: String(body.title ?? "").trim(),
      description: String(body.description ?? "").trim(),
      platforms: platformsArray,
      price_label: String(body.price_label ?? "").trim(),
      image_url: body.image_url || null,
      sub_services: subServices,
      is_highlight: Boolean(body.is_highlight),
      is_active: body.is_active !== false,
      display_order: Number(body.display_order ?? 0),
    };

    let { data, error } = await auth.db
      .from("services")
      .insert(basePayload)
      .select("*")
      .single();

    // Fallback if database column `platforms` was created as `text` instead of `text[]`
    if (error && (error.code === "22P02" || error.code === "42804")) {
      const retry = await auth.db
        .from("services")
        .insert({ ...basePayload, platforms: platformsArray.join(", ") })
        .select("*")
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to create service." },
        { status: 400 }
      );
    }

    const normalized = normalizeService(data as Record<string, unknown>);
    revalidateServicePaths(normalized.id);
    return NextResponse.json({
      service: normalized,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create service." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ error: "Service id is required." }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (body.title !== undefined) updates.title = String(body.title).trim();
    if (body.description !== undefined)
      updates.description = String(body.description).trim();
    if (body.platforms !== undefined)
      updates.platforms = normalizePlatforms(body.platforms);
    if (body.price_label !== undefined)
      updates.price_label = String(body.price_label).trim();
    if (body.image_url !== undefined) updates.image_url = body.image_url || null;
    if (body.sub_services !== undefined)
      updates.sub_services = normalizeSubServices(body.sub_services);
    if (body.is_highlight !== undefined)
      updates.is_highlight = Boolean(body.is_highlight);
    if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);
    if (body.display_order !== undefined)
      updates.display_order = Number(body.display_order ?? 0);

    let { data, error } = await auth.db
      .from("services")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (
      error &&
      updates.platforms !== undefined &&
      (error.code === "22P02" || error.code === "42804")
    ) {
      const retry = await auth.db
        .from("services")
        .update({
          ...updates,
          platforms: normalizePlatforms(updates.platforms).join(", "),
        })
        .eq("id", id)
        .select("*")
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to update service." },
        { status: 400 }
      );
    }

    const normalized = normalizeService(data as Record<string, unknown>);
    revalidateServicePaths(normalized.id);
    return NextResponse.json({
      service: normalized,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update service." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json({ error: "Service id is required." }, { status: 400 });
    }

    const { error } = await auth.db.from("services").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateServicePaths(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete service." },
      { status: 500 }
    );
  }
}
