import { existsSync } from "node:fs";

export default async function setup() {
  if (!existsSync(".env.test")) {
    throw new Error("Rode scripts/dev-services.sh antes dos testes de integração.");
  }
  process.loadEnvFile(".env.test");
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/health`, {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
  }).catch(() => null);
  if (!res?.ok) throw new Error("Supabase local não está respondendo. Rode scripts/dev-services.sh.");
}
