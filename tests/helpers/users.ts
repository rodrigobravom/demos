import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL!;
const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

export function adminClient(): SupabaseClient {
  return createClient(url(), process.env.SUPABASE_SERVICE_ROLE_KEY!, noSession);
}

export function userClient(accessToken: string): SupabaseClient {
  return createClient(url(), process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    ...noSession,
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

export type TestUser = { id: string; email: string; accessToken: string };

export async function createTestUser(): Promise<TestUser> {
  const email = `t-${randomUUID()}@example.com`;
  const password = randomUUID();
  const { data, error } = await adminClient().auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  const anon = createClient(url(), process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, noSession);
  const { data: session, error: signInError } = await anon.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  return { id: data.user.id, email, accessToken: session.session!.access_token };
}

export async function setStorageLimit(userId: string, bytes: number): Promise<void> {
  const { error } = await adminClient().from("profiles").update({ storage_limit_bytes: bytes }).eq("id", userId);
  if (error) throw error;
}
