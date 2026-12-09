import type { SupabaseClient } from "@supabase/supabase-js";

export function normalizeExternalUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function resolveCourseGroupLink(
  course: Record<string, unknown> | null | undefined
): string | null {
  if (!course) return null;
  return (
    normalizeExternalUrl(course.whatsapp_link) ||
    normalizeExternalUrl(course.group_link) ||
    normalizeExternalUrl(course.access_link)
  );
}

export async function fetchCourseWithLinks(
  client: SupabaseClient,
  courseId: string
): Promise<{
  course: {
    id: string;
    title: string;
    price: number;
    whatsapp_link?: string | null;
    group_link?: string | null;
    access_link?: string | null;
  } | null;
  error?: string;
}> {
  const primary = await client
    .from("courses")
    .select("id, title, price, whatsapp_link, group_link, access_link")
    .eq("id", courseId)
    .maybeSingle();

  if (
    primary.error &&
    (primary.error.message.includes("whatsapp_link") ||
      primary.error.message.includes("group_link"))
  ) {
    const fallback = await client
      .from("courses")
      .select("id, title, price, access_link")
      .eq("id", courseId)
      .maybeSingle();

    if (fallback.error) {
      return { course: null, error: fallback.error.message };
    }
    return {
      course: fallback.data as {
        id: string;
        title: string;
        price: number;
        access_link?: string | null;
      } | null,
    };
  }

  if (primary.error) {
    return { course: null, error: primary.error.message };
  }

  return {
    course: primary.data as {
      id: string;
      title: string;
      price: number;
      whatsapp_link?: string | null;
      group_link?: string | null;
      access_link?: string | null;
    } | null,
  };
}

export interface VerifiedEnrollmentInput {
  userId: string;
  courseId: string;
  userEmail: string | null;
  userName: string | null;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  razorpaySignature: string | null;
  amountInInr: number;
}

function extractMissingColumn(errorMessage: string | undefined): string | null {
  if (!errorMessage) return null;
  // PostgREST PGRST204: "Could not find the 'xyz' column of 'enrollments' in the schema cache"
  const pgrstMatch = errorMessage.match(
    /Could not find the '([^']+)' column/i
  );
  if (pgrstMatch?.[1]) return pgrstMatch[1];

  // PostgreSQL 42703: column "xyz" of relation "enrollments" does not exist
  const pgMatch = errorMessage.match(/column "([^"]+)"/i);
  if (pgMatch?.[1]) return pgMatch[1];

  return null;
}

async function mutateWithColumnFallback(
  runQuery: (payload: Record<string, unknown>) => PromiseLike<{
    error: { code?: string; message?: string } | null;
  }>,
  initialPayload: Record<string, unknown>
): Promise<{ error: { code?: string; message?: string } | null }> {
  const payload: Record<string, unknown> = { ...initialPayload };
  const maxAttempts = Object.keys(payload).length + 1;

  for (let i = 0; i < maxAttempts; i++) {
    const res = await runQuery(payload);
    if (!res.error) return { error: null };

    const isMissingCol =
      res.error.code === "PGRST204" ||
      res.error.code === "42703" ||
      Boolean(res.error.message?.includes("Could not find the")) ||
      Boolean(res.error.message?.includes("does not exist"));

    if (!isMissingCol) {
      return { error: res.error };
    }

    const missingCol = extractMissingColumn(res.error.message);
    if (!missingCol || !(missingCol in payload)) {
      return { error: res.error };
    }

    delete payload[missingCol];
  }

  return { error: { message: "Failed to persist enrollment columns." } };
}

export async function upsertVerifiedEnrollment(
  adminClient: SupabaseClient,
  input: VerifiedEnrollmentInput
): Promise<{ error: string | null }> {
  // 1. Check existing enrollment by (user_id, course_id)
  const { data: existingByPair } = await adminClient
    .from("enrollments")
    .select("id")
    .eq("user_id", input.userId)
    .eq("course_id", input.courseId)
    .maybeSingle();

  let existingId: string | null = existingByPair?.id
    ? String(existingByPair.id)
    : null;

  // 2. Also check by razorpay_payment_id (or payment_reference fallback)
  if (!existingId && input.razorpayPaymentId) {
    const byRzpId = await adminClient
      .from("enrollments")
      .select("id")
      .eq("razorpay_payment_id", input.razorpayPaymentId)
      .maybeSingle();

    if (byRzpId.data?.id) {
      existingId = String(byRzpId.data.id);
    } else if (byRzpId.error) {
      const byRef = await adminClient
        .from("enrollments")
        .select("id")
        .eq("payment_reference", input.razorpayPaymentId)
        .maybeSingle();
      if (byRef.data?.id) {
        existingId = String(byRef.data.id);
      }
    }
  }

  const fullPayload: Record<string, unknown> = {
    user_id: input.userId,
    course_id: input.courseId,
    user_email: input.userEmail,
    user_name: input.userName,
    payment_id: input.razorpayPaymentId,
    razorpay_payment_id: input.razorpayPaymentId,
    payment_reference: input.razorpayPaymentId,
    order_id: input.razorpayOrderId,
    razorpay_order_id: input.razorpayOrderId,
    razorpay_signature: input.razorpaySignature,
    status: "active",
    payment_status: "paid",
    amount: input.amountInInr,
    amount_paid: input.amountInInr,
  };

  if (existingId) {
    const updatePayload = { ...fullPayload };
    delete updatePayload.user_id;
    delete updatePayload.course_id;

    const { error } = await mutateWithColumnFallback(
      (p) => adminClient.from("enrollments").update(p).eq("id", existingId),
      updatePayload
    );

    return { error: error ? error.message || "Enrollment update failed." : null };
  }

  const { error } = await mutateWithColumnFallback(
    (p) => adminClient.from("enrollments").insert(p),
    fullPayload
  );

  // Race condition fallback if concurrent verify + webhook inserted simultaneously
  if (error?.code === "23505") {
    return { error: null };
  }

  return { error: error ? error.message || "Enrollment insert failed." : null };
}
