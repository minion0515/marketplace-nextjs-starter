import "server-only";

import { createClient } from "@supabase/supabase-js";
import {
  getSupabasePublicEnv,
  getSupabaseServiceRoleKey,
  isSupabaseAdminConfigured,
} from "@/lib/env";

export function createAdminClient() {
  if (!isSupabaseAdminConfigured()) {
    throw new Error(
      "Supabase admin client is not configured. Keep SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY on the server only.",
    );
  }

  const { url } = getSupabasePublicEnv();

  return createClient(url, getSupabaseServiceRoleKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
