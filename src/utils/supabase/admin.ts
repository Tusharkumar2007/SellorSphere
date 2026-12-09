import { createClient as createSupabaseClient } from "@supabase/supabase-js";

const PLACEHOLDER_KEYS = new Set([
  "your-supabase-service-role-key",
  "your_supabase_service_role_key",
  "replace-with-service-role-key",
]);

export function getAdminEnvStatus() {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const isPlaceholder = PLACEHOLDER_KEYS.has(serviceRoleKey.toLowerCase());

  return {
    supabaseUrl,
    serviceRoleKey,
    hasUrl: Boolean(supabaseUrl),
    hasServiceRoleKey: Boolean(serviceRoleKey) && !isPlaceholder,
    isPlaceholder,
  };
}

export function isAdminClientConfigured(): boolean {
  const { hasUrl, hasServiceRoleKey } = getAdminEnvStatus();
  return hasUrl && hasServiceRoleKey;
}

export function createAdminClient() {
  const { supabaseUrl, serviceRoleKey, hasUrl, hasServiceRoleKey, isPlaceholder } =
    getAdminEnvStatus();

  if (!hasUrl || !hasServiceRoleKey) {
    throw new Error(
      isPlaceholder
        ? "SUPABASE_SERVICE_ROLE_KEY is still set to a placeholder value in .env.local."
        : "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables."
    );
  }

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
