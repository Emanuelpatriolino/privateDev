/**
 * Cliente HTTP tipado da API /api/v1 (Fase 2). Mesma origem: o cookie
 * httpOnly do Better Auth vai junto automaticamente. Erros de domínio
 * chegam como { error } e viram ApiError com status para a UI decidir
 * entre estados de vazio, erro e carregando.
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions {
  json?: unknown;
}

async function request<T>(method: string, path: string, options?: RequestOptions): Promise<T> {
  const init: RequestInit = { method };
  if (options?.json !== undefined) {
    init.headers = { "content-type": "application/json" };
    init.body = JSON.stringify(options.json);
  }
  const response = await fetch(path, init);
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `Falha na requisição (${response.status}).`;
    throw new ApiError(response.status, message);
  }
  return payload as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, json?: unknown) => request<T>("POST", path, { json }),
  put: <T>(path: string, json?: unknown) => request<T>("PUT", path, { json }),
  patch: <T>(path: string, json?: unknown) => request<T>("PATCH", path, { json }),
  delete: <T>(path: string) => request<T>("DELETE", path),
};
