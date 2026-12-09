import {
  fetchCourseWithLinks,
  upsertVerifiedEnrollment,
} from "@/lib/razorpay-enrollment";
import { createAdminClient, isAdminClientConfigured } from "@/utils/supabase/admin";
import crypto from "crypto";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        email?: string;
        contact?: string;
        notes?: Record<string, string>;
      };
    };
    order?: {
      entity?: {
        id?: string;
        notes?: Record<string, string>;
      };
    };
  };
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();

    if (!webhookSecret) {
      console.warn(
        "[razorpay-webhook] RAZORPAY_WEBHOOK_SECRET is not configured; skipping webhook processing."
      );
      return NextResponse.json({
        received: true,
        skipped: "RAZORPAY_WEBHOOK_SECRET is not configured yet.",
      });
    }

    const signature = request.headers.get("x-razorpay-signature")?.trim() || "";
    if (!signature) {
      return NextResponse.json(
        { error: "Missing x-razorpay-signature header." },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const receivedBuf = Buffer.from(signature, "utf8");
    const valid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!valid) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const body = JSON.parse(rawBody) as RazorpayWebhookPayload;
    if (body.event !== "payment.captured" && body.event !== "order.paid") {
      return NextResponse.json({ received: true, ignored: body.event || "unknown" });
    }

    const payment = body.payload?.payment?.entity;
    const razorpayPaymentId = payment?.id?.trim() || "";
    const razorpayOrderId =
      payment?.order_id?.trim() || body.payload?.order?.entity?.id?.trim() || "";

    let notes: Record<string, string> = {
      ...(body.payload?.order?.entity?.notes || {}),
      ...(payment?.notes || {}),
    };

    let courseId = (notes.courseId || notes.course_id || "").trim();
    let userId = (notes.userId || notes.user_id || "").trim();

    // If payment entity didn't carry order notes, look up the order in Razorpay
    if ((!courseId || !userId) && razorpayOrderId) {
      const keyId = (
        process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
        process.env.RAZORPAY_KEY_ID ||
        ""
      ).trim();
      const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
      if (keyId && keySecret) {
        try {
          const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
          const order = await razorpay.orders.fetch(razorpayOrderId);
          const orderNotes = (order?.notes || {}) as Record<string, string>;
          notes = { ...orderNotes, ...notes };
          courseId = courseId || (notes.courseId || notes.course_id || "").trim();
          userId = userId || (notes.userId || notes.user_id || "").trim();
        } catch (orderErr) {
          console.warn("[razorpay-webhook] Unable to fetch Razorpay order notes:", orderErr);
        }
      }
    }

    if (!courseId || !userId || !razorpayPaymentId) {
      return NextResponse.json({
        received: true,
        skipped: "Missing courseId, userId, or payment id in webhook payload.",
      });
    }

    if (!isAdminClientConfigured()) {
      console.warn(
        "[razorpay-webhook] SUPABASE_SERVICE_ROLE_KEY is missing; cannot record webhook enrollment."
      );
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY is not configured." },
        { status: 503 }
      );
    }

    const adminClient = createAdminClient();
    const [{ course }, profileRes] = await Promise.all([
      fetchCourseWithLinks(adminClient, courseId),
      adminClient
        .from("profiles")
        .select("full_name, email")
        .eq("id", userId)
        .maybeSingle(),
    ]);

    const amountInInr = course
      ? Number(course.price)
      : typeof payment?.amount === "number"
        ? Math.round(payment.amount / 100)
        : 0;

    const userEmail =
      (typeof profileRes.data?.email === "string" &&
        profileRes.data.email.trim()) ||
      payment?.email?.trim() ||
      null;
    const userName =
      (typeof profileRes.data?.full_name === "string" &&
        profileRes.data.full_name.trim()) ||
      userEmail?.split("@")[0] ||
      "Student";

    const { error: enrollError } = await upsertVerifiedEnrollment(adminClient, {
      userId,
      courseId,
      userEmail,
      userName,
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature: signature,
      amountInInr,
    });

    if (enrollError) {
      return NextResponse.json({ error: enrollError }, { status: 500 });
    }

    return NextResponse.json({ received: true, recorded: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Webhook processing failed.",
      },
      { status: 500 }
    );
  }
}
