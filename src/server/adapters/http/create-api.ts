import { Hono } from "hono";

import { auditRoutes } from "@/server/adapters/http/routes/audit";
import { invitationRoutes } from "@/server/adapters/http/routes/invitations";
import {
  memberRoutes,
  organizationRoutes,
} from "@/server/adapters/http/routes/organizations";
import { projectRoutes } from "@/server/adapters/http/routes/projects";
import {
  workspaceFileRoutes,
  workspaceRoutes,
} from "@/server/adapters/http/routes/workspaces";
import { createInfrastructure } from "@/server/infra/db";

/**
 * Fábrica da API Hono (plano, seção 5.3): `createApi()` devolve o app e o
 * Next apenas monta em app/api/[[...route]]/route.ts. Migrar para Node
 * próprio é trocar o `handle` por `serve` (@hono/node-server).
 */
export function createApi(): Hono {
  const infra = createInfrastructure();
  const app = new Hono().basePath("/api");

  app.onError((error, c) => {
    // Fallback da borda: erros não mapeados não vazam stack para o cliente.
    console.error("[api] erro não tratado:", error);
    return c.json({ error: "Erro interno do servidor." }, 500);
  });

  app.get("/v1/health", (c) =>
    c.json({ status: "ok", phase: 1, time: new Date().toISOString() }),
  );

  app.route("/", organizationRoutes(infra));
  app.route("/", memberRoutes(infra));
  app.route("/", projectRoutes(infra));
  app.route("/", workspaceRoutes(infra));
  app.route("/", workspaceFileRoutes(infra));
  app.route("/", auditRoutes(infra));
  app.route("/", invitationRoutes(infra));

  app.notFound((c) => c.json({ error: "Rota não encontrada." }, 404));

  return app;
}
