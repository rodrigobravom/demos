import type { Dictionary } from "../i18n/dictionary";
import type { ApiErrorBody } from "../types";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

// fetch para a API do próprio app: JSON in/out e erros com a mensagem pronta para mostrar.
export async function api<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...rest } = init;
  const headers = new Headers(rest.headers);
  if (json !== undefined) headers.set("Content-Type", "application/json");
  let res: Response;
  try {
    res = await fetch(path, { ...rest, headers, body: json !== undefined ? JSON.stringify(json) : rest.body });
  } catch {
    throw new ApiError(0, "offline", "");
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = (data as ApiErrorBody | null)?.error;
    throw new ApiError(res.status, error?.code ?? "error", error?.message ?? "");
  }
  return data as T;
}

// A mensagem do servidor já vem na língua da tela; sem conexão ou sem mensagem, vale o aviso do dicionário.
export function errorMessage(error: unknown, t: Dictionary): string {
  if (error instanceof ApiError && error.code === "offline") return t.common.errors.offline;
  return error instanceof ApiError && error.message ? error.message : t.common.errors.generic;
}

// Avisa a interface (barra de espaço, listas) que a biblioteca mudou.
export const LIBRARY_CHANGED = "demos:library-changed";
export function notifyLibraryChanged() {
  window.dispatchEvent(new Event(LIBRARY_CHANGED));
}
