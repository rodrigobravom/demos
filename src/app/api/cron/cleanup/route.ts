import { apiError, json } from "@/lib/api";
import { cleanup } from "@/lib/tracks/cleanup";

// Chamado pelo Vercel Cron (vercel.json), que envia Authorization: Bearer <CRON_SECRET>.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return apiError(401, "unauthorized", "Não autorizado.");
  }
  return json(await cleanup(new Date()));
}
