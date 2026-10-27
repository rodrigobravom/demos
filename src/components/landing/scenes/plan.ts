// Decisões puras do palco das cenas (o mesmo critério do stage.js da taste skill), separadas do GSAP para testar.

export type PhonePlan = "same" | "rest" | { hold?: number };

// Movimento reduzido e tela baixa (celular deitado, janela baixa: o palco não cabe) sempre mostram a composição
// final. No celular a cena pode descansar ("rest"), herdar o hold do computador ("same", o padrão) ou ter um hold
// próprio.
export function scenePlan(
  env: { phone: boolean; reduced: boolean; short?: boolean },
  opts: { hold: number; phone?: PhonePlan },
): { mode: "rest" } | { mode: "live"; hold: number } {
  if (env.reduced || env.short) return { mode: "rest" };
  if (!env.phone) return { mode: "live", hold: opts.hold };
  const phone = opts.phone ?? "same";
  if (phone === "rest") return { mode: "rest" };
  if (phone === "same") return { mode: "live", hold: opts.hold };
  return { mode: "live", hold: phone.hold ?? opts.hold };
}

// Em qual batida a cena está, de 0 a beats-1, para um progresso de 0 a 1.
export function beatAt(progress: number, beats: number): number {
  return Math.max(0, Math.min(beats - 1, Math.floor(progress * beats)));
}
