import { isSmtpConfigured, sendCustomerEmail } from "@/lib/mailer";
import {
  fetchCourseWithLinks,
  resolveCourseGroupLink,
} from "@/lib/razorpay-enrollment";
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

    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    if (!keySecret) {
      return NextResponse.json(
        { error: "RAZORPAY_KEY_SECRET is not configured." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      courseId?: string;
    };

    const razorpay_order_id = body.razorpay_order_id?.trim() || "";
    const razorpay_payment_id = body.razorpay_payment_id?.trim() || "";
    const razorpay_signature = body.razorpay_signature?.trim() || "";
    const courseId = body.courseId?.trim() || "";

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

    // 1. Verify Razorpay HMAC-SHA256 payment signature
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

    // 2. Fetch the course row from public.courses using the public Supabase client
    const supabase = await createClient();
    const { course, error: courseError } = await fetchCourseWithLinks(
      supabase,
      courseId
    );

    if (courseError || !course) {
      return NextResponse.json(
        { error: courseError || "Course record not found." },
        { status: 404 }
      );
    }

    const whatsappLink = resolveCourseGroupLink(
      course as unknown as Record<string, unknown>
    );
    const redirectUrl = whatsappLink || "/workshops";

    // Optional confirmation email if SMTP is configured and user session has an email
    if (isSmtpConfigured()) {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const userEmail = user?.email?.trim();
        if (userEmail) {
          const courseTitle =
            typeof course.title === "string" && course.title.trim()
              ? course.title.trim()
              : "Kivanto Workshop";
          const amountFormatted = new Intl.NumberFormat("en-IN").format(
            Number(course.price)
          );
          const accessSection = whatsappLink
            ? `<p style="margin:16px 0;"><a href="${whatsappLink}" style="display:inline-block;background:#1B4332;color:#FFFFFF;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;">Join WhatsApp Group Now</a></p>`
            : `<p style="margin:16px 0;color:#52606D;">Visit Kivanto Workshops for upcoming session details.</p>`;

          await sendCustomerEmail({
            to: userEmail,
            subject: `Payment Confirmed: ${courseTitle}`,
            html: `
              <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#FFFFFF;color:#1F2933;border:1px solid #E5E0D8;border-radius:16px;">
                <p style="font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#1B4332;margin:0 0 8px;">Kivanto</p>
                <h1 style="font-size:22px;margin:0 0 12px;color:#1F2933;">You&apos;re confirmed for ${courseTitle}</h1>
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
        }
      } catch {
        // Non-blocking: verified payment redirect must still succeed cleanly.
      }
    }

    return NextResponse.json({
      success: true,
      paymentId: razorpay_payment_id,
      redirectUrl,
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
