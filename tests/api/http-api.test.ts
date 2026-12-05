import { describe, expect, it } from "vitest";

import { createApi } from "@/server/adapters/http/create-api";

/**
 * Contrato HTTP do esqueleto da Fase 1: health, rota inexistente e rota
 * protegida sem sessão. Sem banco: os casos de uso não são tocados aqui.
 */
describe("API Hono (esqueleto)", () => {
  it("responde health em /api/v1/health", async () => {
    const app = createApi();
    const response = await app.request("/api/v1/health");
    expect(response.status).toBe(200);
    const body = (await response.json()) as { status: string; phase: number };
    expect(body.status).toBe("ok");
    expect(body.phase).toBe(1);
  });

  it("rota inexistente devolve 404 com corpo JSON", async () => {
    const app = createApi();
    const response = await app.request("/api/v1/inexistente");
    expect(response.status).toBe(404);
    const body = (await response.json()) as { error: string };
    expect(body.error).toBe("Rota não encontrada.");
  });

  it("rota protegida sem sessão devolve 401", async () => {
    const app = createApi();
    const response = await app.request("/api/v1/organizations/org-x/members");
    expect(response.status).toBe(401);
    const body = (await response.json()) as { error: string };
    expect(body.error).toContain("Sessão");
  });
});
