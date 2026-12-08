import { requireAdminAccess } from "@/lib/admin-auth";
import { normalizeCourse } from "@/lib/normalizers";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

function revalidateCoursePaths() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/workshops");
  revalidatePath("/your-courses");
  revalidatePath("/admin");
}

function parseCourseCountdown(body: Record<string, unknown>) {
  const showDays =
    body.countdown_show_days === undefined
      ? true
      : Boolean(body.countdown_show_days);
  const showHours =
    body.countdown_show_hours === undefined
      ? true
      : Boolean(body.countdown_show_hours);
  const showMinutes =
    body.countdown_show_minutes === undefined
      ? true
      : Boolean(body.countdown_show_minutes);
  const showSeconds =
    body.countdown_show_seconds === undefined
      ? true
      : Boolean(body.countdown_show_seconds);
  const anyUnit = showDays || showHours || showMinutes || showSeconds;

  let countdownTarget: string | null = null;
  if (
    typeof body.countdown_target === "string" &&
    body.countdown_target.trim()
  ) {
    const parsed = new Date(body.countdown_target.trim());
    if (!Number.isNaN(parsed.getTime())) {
      countdownTarget = parsed.toISOString();
    }
  }

  return {
    countdown_enabled: Boolean(body.countdown_enabled),
    countdown_target: countdownTarget,
    countdown_show_days: showDays,
    countdown_show_hours: showHours,
    countdown_show_minutes: showMinutes,
    countdown_show_seconds: anyUnit ? showSeconds : true,
    countdown_label:
      String(body.countdown_label ?? "").trim() || "left to start",
  };
}

export async function POST(request: Request) {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const countdown = parseCourseCountdown(body);

    const { data, error } = await auth.db
      .from("courses")
      .insert({
        title: String(body.title ?? "").trim(),
        description: String(body.description ?? "").trim(),
        type: body.type === "course" ? "course" : "workshop",
        price: Number(body.price ?? 0),
        access_link: body.access_link ? String(body.access_link).trim() : null,
        image_url: body.image_url || null,
        display_order: Number(body.display_order ?? 0),
        is_active: body.is_active !== false,
        ...countdown,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateCoursePaths();
    return NextResponse.json({
      course: normalizeCourse(data as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create course." },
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
    const body = (await request.json()) as Record<string, unknown>;
    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ error: "Course id is required." }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (body.title !== undefined) updates.title = String(body.title).trim();
    if (body.description !== undefined)
      updates.description = String(body.description).trim();
    if (body.type !== undefined)
      updates.type = body.type === "course" ? "course" : "workshop";
    if (body.price !== undefined) updates.price = Number(body.price ?? 0);
    if (body.access_link !== undefined)
      updates.access_link = body.access_link
        ? String(body.access_link).trim()
        : null;
    if (body.image_url !== undefined) updates.image_url = body.image_url || null;
    if (body.display_order !== undefined)
      updates.display_order = Number(body.display_order ?? 0);
    if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);

    if (
      body.countdown_enabled !== undefined ||
      body.countdown_target !== undefined ||
      body.countdown_show_days !== undefined ||
      body.countdown_show_hours !== undefined ||
      body.countdown_show_minutes !== undefined ||
      body.countdown_show_seconds !== undefined ||
      body.countdown_label !== undefined
    ) {
      Object.assign(updates, parseCourseCountdown(body));
    }

    const { data, error } = await auth.db
      .from("courses")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateCoursePaths();
    return NextResponse.json({
      course: normalizeCourse(data as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update course." },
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
      return NextResponse.json({ error: "Course id is required." }, { status: 400 });
    }

    const { error } = await auth.db.from("courses").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateCoursePaths();
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete course." },
      { status: 500 }
    );
  }
}
