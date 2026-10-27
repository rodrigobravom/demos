import { formatBytes } from "./format";

export const MESSAGES = {
  unsupported_format: "Formato não aceito. Envie mp3, wav, m4a, aac, flac, aiff, ogg ou opus.",
  too_large: "Arquivo acima de 200 MB.",
  empty: "Arquivo vazio.",
  quotaExceeded: (limitBytes: number) =>
    `Seu espaço acabou (${formatBytes(limitBytes, "pt")}). Apague algumas demos para liberar espaço.`,
  uploadInterrupted: "Envio interrompido",
  processingFailed: "Falhou",
  invalidAudio: "Este arquivo não é um áudio válido",
  offline: "Sem conexão",
  linkUnavailable: "Este link não está mais disponível",
  emptyProject: "Nenhuma faixa pronta ainda.",
  unauthorized: "Faça login para continuar.",
  notFound: "Não encontrado.",
} as const;
