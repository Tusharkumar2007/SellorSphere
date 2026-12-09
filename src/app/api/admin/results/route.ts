import { requireAdminAccess } from "@/lib/admin-auth";
import { fetchAdminResults } from "@/lib/data";
import { normalizeResult } from "@/lib/normalizers";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { results, error } = await fetchAdminResults(auth.db);
  if (error) {
    return NextResponse.json({ error }, { status: 500 });
  }

  return NextResponse.json({ results });
}

function revalidateResultPaths() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function POST(request: Request) {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const { data, error } = await auth.db
      .from("results")
      .insert({
        title: String(body.title ?? "").trim(),
        description: String(body.description ?? "").trim(),
        image_url: body.image_url ? String(body.image_url).trim() : null,
        display_order: Number(body.display_order ?? 0),
        is_active: body.is_active !== false,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to create result." },
        { status: 400 }
      );
    }

    revalidateResultPaths();
    return NextResponse.json({
      result: normalizeResult(data as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create result." },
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
      return NextResponse.json(
        { error: "Result id is required." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = {};
    if (body.title !== undefined) updates.title = String(body.title).trim();
    if (body.description !== undefined)
      updates.description = String(body.description).trim();
    if (body.image_url !== undefined)
      updates.image_url = body.image_url ? String(body.image_url).trim() : null;
    if (body.display_order !== undefined)
      updates.display_order = Number(body.display_order ?? 0);
    if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);

    const { data, error } = await auth.db
      .from("results")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to update result." },
        { status: 400 }
      );
    }

    revalidateResultPaths();
    return NextResponse.json({
      result: normalizeResult(data as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update result." },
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
      return NextResponse.json(
        { error: "Result id is required." },
        { status: 400 }
      );
    }

    const { error } = await auth.db.from("results").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateResultPaths();
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete result." },
      { status: 500 }
    );
  }
}
