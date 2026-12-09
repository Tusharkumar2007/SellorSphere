import { requireAdminAccess } from "@/lib/admin-auth";
import { fetchAdminReviews } from "@/lib/data";
import { normalizeReview } from "@/lib/normalizers";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { reviews, error } = await fetchAdminReviews(auth.db);
  if (error) {
    return NextResponse.json({ error }, { status: 500 });
  }

  return NextResponse.json({ reviews });
}

function revalidateReviewPaths() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/admin");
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
        { error: "Review id is required." },
        { status: 400 }
      );
    }

    const { data, error } = await auth.db
      .from("reviews")
      .update({ is_approved: Boolean(body.is_approved) })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to update review." },
        { status: 400 }
      );
    }

    revalidateReviewPaths();
    return NextResponse.json({
      review: normalizeReview(data as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update review." },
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
        { error: "Review id is required." },
        { status: 400 }
      );
    }

    const { error } = await auth.db.from("reviews").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateReviewPaths();
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete review." },
      { status: 500 }
    );
  }
}
