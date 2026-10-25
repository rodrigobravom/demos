import type { ApiErrorBody } from "./types";

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

export function apiError(status: number, code: string, message: string): Response {
  const body: ApiErrorBody = { error: { code, message } };
  return Response.json(body, { status });
}
