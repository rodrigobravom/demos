import { after } from "next/server";
import { processTrack } from "./process";

// Roda a conversão depois de responder, ainda dentro da mesma função (maxDuration da rota).
export function scheduleProcessing(trackId: string): void {
  after(() => processTrack(trackId));
}
