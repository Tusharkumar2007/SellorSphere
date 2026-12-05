import { createAdminClient, isAdminClientConfigured } from "@/utils/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/server";
import crypto from "crypto";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 503 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: "RAZORPAY_KEY_SECRET is not configured." },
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

    const body = (await request.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      courseId?: string;
    };

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      courseId,
    } = body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !courseId
    ) {
      return NextResponse.json(
        { error: "Missing required Razorpay verification fields." },
        { status: 400 }
      );
    }

    // 2. Verify Razorpay HMAC-SHA256 signature
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "utf8");
    const receivedBuffer = Buffer.from(razorpay_signature, "utf8");

    const isAuthentic =
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    if (!isAuthentic) {
      return NextResponse.json(
        { error: "Invalid payment signature." },
        { status: 400 }
      );
    }

    // 3. Insert enrollment using server-side Supabase admin client (SUPABASE_SERVICE_ROLE_KEY)
    if (!isAdminClientConfigured()) {
      return NextResponse.json(
        {
          error:
            "SUPABASE_SERVICE_ROLE_KEY is missing in .env.local for verified enrollment recording.",
        },
        { status: 503 }
      );
    }

    const adminClient = createAdminClient();

    const { data: course, error: courseError } = await adminClient
      .from("courses")
      .select("id, price, access_link")
      .eq("id", courseId)
      .maybeSingle();

    if (courseError || !course) {
      return NextResponse.json(
        { error: "Course record not found." },
        { status: 404 }
      );
    }

    const { error: enrollError } = await adminClient
      .from("enrollments")
      .insert({
        user_id: user.id,
        course_id: course.id,
        amount_paid: Number(course.price),
        payment_status: "paid",
        payment_reference: razorpay_payment_id,
      });

    if (enrollError && enrollError.code !== "23505") {
      return NextResponse.json(
        { error: enrollError.message },
        { status: 500 }
      );
    }

    const accessLink =
      typeof course.access_link === "string" && course.access_link.trim()
        ? course.access_link.trim()
        : null;

    return NextResponse.json({
      success: true,
      paymentId: razorpay_payment_id,
      accessLink,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Payment verification failed.",
      },
      { status: 500 }
    );
  }
}
