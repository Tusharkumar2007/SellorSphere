import { normalizeReview } from "@/lib/normalizers";
import { createAdminClient, isAdminClientConfigured } from "@/utils/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      reviewer_name?: string;
      business_name?: string;
      rating?: number;
      comment?: string;
    };

    const reviewerName = String(body.reviewer_name ?? "").trim();
    const businessName = String(body.business_name ?? "").trim();
    const comment = String(body.comment ?? "").trim();
    const rating = Number(body.rating ?? 0);

    if (!reviewerName || !comment) {
      return NextResponse.json(
        { error: "Name and review comment are required." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Please select a rating between 1 and 5 stars." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        review: {
          id: `preview-review-${Date.now()}`,
          reviewer_name: reviewerName,
          business_name: businessName || null,
          rating,
          comment,
          is_approved: true,
          created_at: new Date().toISOString(),
        },
      });
    }

    const db = isAdminClientConfigured()
      ? createAdminClient()
      : await createClient();

    const { data, error } = await db
      .from("reviews")
      .insert({
        reviewer_name: reviewerName,
        business_name: businessName || null,
        rating,
        comment,
        is_approved: true,
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Unable to submit review." },
        { status: 400 }
      );
    }

    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({
      review: normalizeReview(data as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to submit review.",
      },
      { status: 500 }
    );
  }
}
