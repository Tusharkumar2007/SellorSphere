import { requireAdminAccess } from "@/lib/admin-auth";
import { fetchAdminFaqs } from "@/lib/data";
import { normalizeFaq } from "@/lib/normalizers";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { faqs, error } = await fetchAdminFaqs(auth.db);
  if (error) {
    return NextResponse.json({ error }, { status: 500 });
  }

  return NextResponse.json({ faqs });
}

function revalidateFaqPaths() {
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
      .from("faqs")
      .insert({
        question: String(body.question ?? "").trim(),
        answer: String(body.answer ?? "").trim(),
        display_order: Number(body.display_order ?? 0),
        is_active: body.is_active !== false,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to create FAQ." },
        { status: 400 }
      );
    }

    revalidateFaqPaths();
    return NextResponse.json({
      faq: normalizeFaq(data as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create FAQ." },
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
      return NextResponse.json({ error: "FAQ id is required." }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (body.question !== undefined)
      updates.question = String(body.question).trim();
    if (body.answer !== undefined) updates.answer = String(body.answer).trim();
    if (body.display_order !== undefined)
      updates.display_order = Number(body.display_order ?? 0);
    if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);

    const { data, error } = await auth.db
      .from("faqs")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to update FAQ." },
        { status: 400 }
      );
    }

    revalidateFaqPaths();
    return NextResponse.json({
      faq: normalizeFaq(data as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update FAQ." },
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
      return NextResponse.json({ error: "FAQ id is required." }, { status: 400 });
    }

    const { error } = await auth.db.from("faqs").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateFaqPaths();
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete FAQ." },
      { status: 500 }
    );
  }
}
