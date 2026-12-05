import { Hono } from "hono";

import { jsonError, withErrorHandling } from "@/server/adapters/http/errors";
import {
  buildContext,
  globalActor,
  requireMembershipRole,
  requireSessionUser,
} from "@/server/adapters/http/session";
import { createProject, getProject, listProjects } from "@/server/core";
import type { Infrastructure } from "@/server/infra/db";

/**
 * Rotas de projetos (/v1). A leitura por id resolve o projeto primeiro
 * para achar a organização e exigir membership (isolamento por orgId).
 */
export function projectRoutes(infra: Infrastructure): Hono {
  const routes = new Hono();

  routes.post("/v1/organizations/:orgId/projects", async (c) => {
    const orgId = c.req.param("orgId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireMembershipRole(infra, orgId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      const body: unknown = await c.req.json();
      return createProject(ctx, body);
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 201);
  });

  routes.get("/v1/organizations/:orgId/projects", async (c) => {
    const orgId = c.req.param("orgId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireMembershipRole(infra, orgId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      return listProjects(ctx, { orgId });
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  routes.get("/v1/projects/:projectId", async (c) => {
    const projectId = c.req.param("projectId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const project = await infra.projects.findById(projectId);
      if (!project) {
        return c.json({ error: "Projeto não encontrado." }, 404);
      }
      const role = await requireMembershipRole(infra, project.orgId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      return getProject(ctx, { projectId });
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  return routes;
}
