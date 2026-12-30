const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.SUPABASE_PUBLISHABLE_KEY;

export function getSupabasePublicEnv() {
  return {
    url: supabaseUrl ?? "",
    anonKey: supabaseAnonKey ?? "",
  };
}

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function getSupabaseServiceRoleKey() {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.SUPABASE_SECRET_KEY ??
    ""
  );
}

export function isSupabaseAdminConfigured() {
  return isSupabaseConfigured() && Boolean(getSupabaseServiceRoleKey());
}

export function getSupabaseJwksUrl() {
  return (
    process.env.SUPABASE_JWKS_URL ??
    (supabaseUrl ? `${supabaseUrl}/auth/v1/.well-known/jwks.json` : "")
  );
}
