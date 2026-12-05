import { handle } from "hono/vercel";
import type { Hono } from "hono";

import { createApi } from "@/server/adapters/http/create-api";

/**
 * Montagem do Hono no Next (plano, seção 5.3). A API é versionada em
 * /api/v1. O app nasce na primeira requisição — o build coleta rotas sem
 * exigir banco nem segredos. Migrar para Node próprio é trocar o `handle`
 * por `serve` (@hono/node-server) e manter a mesma fábrica.
 */
export const dynamic = "force-dynamic";

let cachedHandler: ((request: Request) => Response | Promise<Response>) | null = null;

function getHandler(): (request: Request) => Response | Promise<Response> {
  if (!cachedHandler) {
    const app: Hono = createApi();
    cachedHandler = handle(app);
  }
  return cachedHandler;
}

function dispatch(request: Request): Response | Promise<Response> {
  return getHandler()(request);
}

export const GET = dispatch;
export const POST = dispatch;
export const PATCH = dispatch;
export const DELETE = dispatch;
