import { createAdminClient, isAdminClientConfigured } from "@/utils/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const keyId = (
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.RAZORPAY_KEY_ID ||
      ""
    ).trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          error:
            "Razorpay Test Keys are not configured yet. Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local.",
        },
        { status: 503 }
      );
    }

    // 1. Verify authenticated user
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { courseId?: string };
    const courseId = body.courseId?.trim();

    if (!courseId) {
      return NextResponse.json(
        { error: "courseId is required." },
        { status: 400 }
      );
    }

    // 2. Fetch authoritative course price from Supabase (never trust client price)
    const reader = isAdminClientConfigured() ? createAdminClient() : supabase;
    const { data: course, error: courseError } = await reader
      .from("courses")
      .select("id, title, price, is_active")
      .eq("id", courseId)
      .eq("is_active", true)
      .maybeSingle();

    if (courseError || !course) {
      return NextResponse.json(
        { error: "Workshop or course not found." },
        { status: 404 }
      );
    }

    // 3. Check if already enrolled
    const { data: existingEnrollment } = await reader
      .from("enrollments")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", course.id)
      .maybeSingle();

    if (existingEnrollment) {
      return NextResponse.json(
        { error: "You are already enrolled in this course." },
        { status: 409 }
      );
    }

    const priceInInr = Number(course.price);
    if (!Number.isFinite(priceInInr) || priceInInr <= 0) {
      return NextResponse.json(
        { error: "Invalid course price configuration." },
        { status: 400 }
      );
    }

    const amountInPaise = Math.round(priceInInr * 100);

    // 4. Create Razorpay order
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `ss_${course.id.slice(0, 8)}_${Date.now()}`.slice(0, 40),
      notes: {
        course_id: course.id,
        user_id: user.id,
        courseId: course.id,
        userId: user.id,
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      courseTitle: course.title,
      keyId,
    });
  } catch (err: unknown) {
    const rzpErr = err as {
      statusCode?: number;
      error?: { description?: string; code?: string };
    };
    const description = rzpErr?.error?.description;
    const status =
      typeof rzpErr?.statusCode === "number" &&
      rzpErr.statusCode >= 400 &&
      rzpErr.statusCode < 600
        ? rzpErr.statusCode
        : 500;

    const message =
      err instanceof Error
        ? err.message
        : status === 401
          ? "Razorpay authentication failed. Verify that NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local are a matching active pair (same Test/Live mode, no typos or extra spaces) and restart the server."
          : description || "Failed to create Razorpay order.";

    return NextResponse.json({ error: message }, { status });
  }
}
