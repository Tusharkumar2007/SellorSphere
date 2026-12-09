import { requireAdminAccess } from "@/lib/admin-auth";
import { fetchAdminEnrollments } from "@/lib/data";
import { NextResponse } from "next/server";

export async function GET() {
  const auth = await requireAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { enrollments, error } = await fetchAdminEnrollments(auth.db);
  if (error && enrollments.length === 0) {
    return NextResponse.json({ error }, { status: 500 });
  }

  return NextResponse.json({
    enrollments,
    warning: error,
  });
}
