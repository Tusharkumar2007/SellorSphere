import { isSmtpConfigured, sendCustomerEmail } from "@/lib/mailer";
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

    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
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
      .select("id, title, price, access_link")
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

    if (isSmtpConfigured() && user.email) {
      try {
        const courseTitle =
          typeof course.title === "string" && course.title.trim()
            ? course.title.trim()
            : "Kivanto Workshop";
        const amountFormatted = new Intl.NumberFormat("en-IN").format(
          Number(course.price)
        );
        const accessSection = accessLink
          ? `<p style="margin:16px 0;"><a href="${accessLink}" style="display:inline-block;background:#1B4332;color:#FFFFFF;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;">Join Workshop Access Link</a></p>`
          : `<p style="margin:16px 0;color:#52606D;">You can access all your enrolled courses anytime in your Kivanto account under Enrolled Courses.</p>`;

        await sendCustomerEmail({
          to: user.email,
          subject: `Enrollment Confirmed: ${courseTitle}`,
          html: `
            <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#FFFFFF;color:#1F2933;border:1px solid #E5E0D8;border-radius:16px;">
              <p style="font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#1B4332;margin:0 0 8px;">Kivanto</p>
              <h1 style="font-size:22px;margin:0 0 12px;color:#1F2933;">You&apos;re enrolled in ${courseTitle}</h1>
              <p style="font-size:14px;line-height:1.6;color:#52606D;margin:0 0 16px;">Thank you for your payment. Your workshop seat is confirmed.</p>
              <div style="background:#F5F1EB;padding:14px 16px;border-radius:12px;font-size:13px;line-height:1.7;">
                <div><strong>Workshop:</strong> ${courseTitle}</div>
                <div><strong>Amount Paid:</strong> ₹${amountFormatted}</div>
                <div><strong>Payment ID:</strong> ${razorpay_payment_id}</div>
              </div>
              ${accessSection}
              <p style="font-size:12px;color:#52606D;margin-top:20px;">Need help? Simply reply directly to this email.</p>
            </div>
          `,
        });
      } catch {
        // Non-blocking: payment & enrollment are already recorded cleanly.
      }
    }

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
