import { MESSAGES } from "../messages";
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
    throw new ApiError(0, "offline", MESSAGES.offline);
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = (data as ApiErrorBody | null)?.error;
    throw new ApiError(res.status, error?.code ?? "error", error?.message ?? "Algo deu errado. Tente de novo.");
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Algo deu errado. Tente de novo.";
}

// Avisa a interface (barra de espaço, listas) que a biblioteca mudou.
export const LIBRARY_CHANGED = "demos:library-changed";
export function notifyLibraryChanged() {
  window.dispatchEvent(new Event(LIBRARY_CHANGED));
}
