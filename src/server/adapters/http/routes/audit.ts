import { Hono } from "hono";

import { jsonError, withErrorHandling } from "@/server/adapters/http/errors";
import {
  buildContext,
  globalActor,
  requireMembershipRole,
  requireSessionUser,
} from "@/server/adapters/http/session";
import { listAuditEvents } from "@/server/core";
import type { Infrastructure } from "@/server/infra/db";

/**
 * Leitura da auditoria por organização (/v1). Somente inclusão no núcleo:
 * não existem rotas de edição nem exclusão, por desenho (seção 9).
 */
export function auditRoutes(infra: Infrastructure): Hono {
  const routes = new Hono();

  routes.get("/v1/organizations/:orgId/audit", async (c) => {
    const orgId = c.req.param("orgId");
    const projectId = c.req.query("projectId");
    const limitRaw = c.req.query("limit");
    const limit =
      limitRaw === undefined ? undefined : Number.parseInt(limitRaw, 10);
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireMembershipRole(infra, orgId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      return listAuditEvents(ctx, {
        orgId,
        ...(projectId ? { projectId } : {}),
        ...(limit !== undefined && Number.isFinite(limit) ? { limit } : {}),
      });
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  return routes;
}
