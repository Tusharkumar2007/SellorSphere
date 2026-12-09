import { getCurrentUserProfile } from "@/lib/data";
import {
  createAdminClient,
  getAdminEnvStatus,
  isAdminClientConfigured,
} from "@/utils/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/server";
import {
  createClient as createSupabaseClient,
  type SupabaseClient,
} from "@supabase/supabase-js";
import { headers } from "next/headers";

function isEmailMatchingAdminEnv(email: string | null | undefined): boolean {
  const configuredEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (!configuredEmail || !email) return false;
  return email.trim().toLowerCase() === configuredEmail;
}

async function resolveBearerUser() {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();
  if (!supabaseUrl || !supabaseAnonKey) return null;

  try {
    const reqHeaders = await headers();
    const authHeader = reqHeaders.get("authorization") || "";
    if (!authHeader.toLowerCase().startsWith("bearer ")) return null;
    const token = authHeader.slice(7).trim();
    if (!token) return null;

    const client = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const {
      data: { user },
      error,
    } = await client.auth.getUser(token);

    if (error || !user) return null;
    return { client, user, token };
  } catch {
    return null;
  }
}

export async function requireAdminAccess() {
  if (!isSupabaseConfigured()) {
    console.error("[admin-auth] Supabase URL or anon key is not configured.");
    return { ok: false as const, status: 503, error: "Supabase not configured." };
  }

  const configuredAdminEmail = (process.env.ADMIN_EMAIL || "").trim();
  let profile = await getCurrentUserProfile();
  let bearerClient: SupabaseClient | null = null;

  // Fallback to Authorization: Bearer token when cookies are not present
  if (!profile) {
    const bearer = await resolveBearerUser();
    if (bearer) {
      bearerClient = bearer.client;
      const user = bearer.user;
      const meta = user.user_metadata ?? {};
      const appMeta = user.app_metadata ?? {};

      let role =
        (typeof appMeta.role === "string" ? appMeta.role : undefined) ||
        (typeof meta.role === "string" ? meta.role : undefined) ||
        "user";

      const lookupDb = isAdminClientConfigured()
        ? createAdminClient()
        : bearer.client;
      const { data: row } = await lookupDb
        .from("profiles")
        .select("full_name, phone, email, role")
        .eq("id", user.id)
        .maybeSingle();

      if (row?.role) {
        role = String(row.role);
      } else if (isEmailMatchingAdminEnv(user.email)) {
        role = "admin";
      }

      profile = {
        id: user.id,
        email: row?.email || user.email || "",
        full_name:
          row?.full_name ||
          (typeof meta.full_name === "string" ? meta.full_name : "") ||
          user.email?.split("@")[0] ||
          "Seller",
        phone:
          row?.phone ??
          (typeof meta.phone === "string" ? meta.phone : "") ??
          "",
        role,
      };
    }
  }

  if (!profile) {
    console.warn(
      "[admin-auth] No authenticated user session found in cookies or Authorization header."
    );
    return {
      ok: false as const,
      status: 401,
      error: "Unauthorized. Please log in with your admin account.",
    };
  }

  const matchesAdminEmail = isEmailMatchingAdminEnv(profile.email);
  const hasAdminRole = profile.role === "admin" || matchesAdminEmail;

  if (!hasAdminRole) {
    if (!configuredAdminEmail) {
      console.warn(
        `[admin-auth] Access denied for ${profile.email || profile.id}: profiles.role is '${profile.role}' (expected 'admin') and ADMIN_EMAIL env var is not set.`
      );
    } else {
      console.warn(
        `[admin-auth] Access denied for ${profile.email || profile.id}: profiles.role is '${profile.role}' and email does not match ADMIN_EMAIL.`
      );
    }
    return {
      ok: false as const,
      status: 403,
      error: configuredAdminEmail
        ? `Admin access required for ${profile.email || "this account"} (must have profiles.role = 'admin' or match ADMIN_EMAIL).`
        : `Admin access required for ${profile.email || "this account"} (profiles.role is '${profile.role}', expected 'admin').`,
    };
  }

  const envStatus = getAdminEnvStatus();
  if (!envStatus.hasServiceRoleKey) {
    console.warn(
      `[admin-auth] SUPABASE_SERVICE_ROLE_KEY is ${
        envStatus.isPlaceholder ? "still a placeholder" : "missing"
      } in .env.local; falling back to user session client (RLS-restricted tables such as enrollments/profiles may fail).`
    );
  }

  const db = envStatus.hasServiceRoleKey
    ? createAdminClient()
    : bearerClient || (await createClient());

  return {
    ok: true as const,
    profile,
    db,
    usingServiceRole: envStatus.hasServiceRoleKey,
  };
}
