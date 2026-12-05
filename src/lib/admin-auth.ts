import { getCurrentUserProfile } from "@/lib/data";
import { createAdminClient, isAdminClientConfigured } from "@/utils/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/server";

export async function requireAdminAccess() {
  if (!isSupabaseConfigured()) {
    return { ok: false as const, status: 503, error: "Supabase not configured." };
  }

  const profile = await getCurrentUserProfile();
  if (!profile) {
    return { ok: false as const, status: 401, error: "Unauthorized." };
  }

  if (profile.role !== "admin") {
    return { ok: false as const, status: 403, error: "Admin access required." };
  }

  const db = isAdminClientConfigured()
    ? createAdminClient()
    : await createClient();

  return { ok: true as const, profile, db };
}
