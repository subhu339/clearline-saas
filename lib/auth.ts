// Supabase Auth helpers — drop-in replacements for Clerk's auth() server helper
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY!;

/** Server-side: get current userId from Supabase session cookie */
export async function getServerUserId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const client = createServerClient(url, anon, {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll() {},
      },
    });
    const { data: { user } } = await client.auth.getUser();
    return user?.id ?? null;
  } catch {
    return null;
  }
}

/** Admin client for server-side DB access (bypasses RLS) */
export const adminClient = createClient(url, service, {
  auth: { autoRefreshToken: false, persistSession: false },
});
