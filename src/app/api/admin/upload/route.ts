import { requireAdminAccess } from "@/lib/admin-auth";
import { isAdminClientConfigured } from "@/utils/supabase/admin";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "uploads").replace(
      /[^a-zA-Z0-9_-]/g,
      ""
    );

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Image file is required." },
        { status: 400 }
      );
    }

    // Ensure `media` bucket exists when service-role client is available
    if (isAdminClientConfigured()) {
      const { data: buckets } = await auth.db.storage.listBuckets();
      const exists = buckets?.some((b) => b.id === "media");
      if (!exists) {
        await auth.db.storage.createBucket("media", { public: true });
      }
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `${folder}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await auth.db.storage
      .from("media")
      .upload(filePath, buffer, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message },
        { status: 400 }
      );
    }

    const {
      data: { publicUrl },
    } = auth.db.storage.from("media").getPublicUrl(filePath);

    return NextResponse.json({ publicUrl });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to upload image.",
      },
      { status: 500 }
    );
  }
}
