// Monta Requests autenticadas e o contexto de params que o Next passa aos route handlers.
export function authed(path: string, token: string, init: RequestInit = {}): Request {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  return new Request(`http://localhost:3000${path}`, { ...init, headers });
}

export function ctx<T extends Record<string, string>>(params: T) {
  return { params: Promise.resolve(params) };
}

export function body(data: unknown): RequestInit {
  return { method: "POST", body: JSON.stringify(data) };
}
