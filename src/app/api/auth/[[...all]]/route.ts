import { toNextJsHandler } from "better-auth/next-js";

import { getAuth } from "@/server/adapters/auth/better-auth";
import { jsonError } from "@/server/adapters/http/errors";

/**
 * Rotas do Better Auth (cadastro, login, sessão) em /api/auth/**. A
 * instância é criada na primeira requisição — o build não exige segredos.
 * Sem ambiente configurado, responde 503 em vez de vazar erro interno.
 */
export const dynamic = "force-dynamic";

function authHandler(request: Request): Promise<Response> {
  try {
    const handlers = toNextJsHandler(getAuth());
    const method = request.method === "POST" ? handlers.POST : handlers.GET;
    return Promise.resolve(method(request));
  } catch {
    return Promise.resolve(
      jsonError(503, {
        error: "Autenticação não configurada: defina DATABASE_URL e BETTER_AUTH_SECRET.",
      }),
    );
  }
}

export const GET = authHandler;
export const POST = authHandler;
