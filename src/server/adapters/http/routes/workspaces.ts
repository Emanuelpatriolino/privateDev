import { Hono } from "hono";

import { jsonError, withErrorHandling } from "@/server/adapters/http/errors";
import {
  buildContext,
  globalActor,
  requireProjectRole,
  requireSessionUser,
} from "@/server/adapters/http/session";
import {
  createWorkspace,
  listFiles,
  listWorkspaces,
  readFile,
  runCommand,
  saveFile,
} from "@/server/core";
import { NotFoundError } from "@/server/core/errors";
import type { Infrastructure } from "@/server/infra/db";
import type { Role } from "@/shared/types/core";

/** Une o corpo JSON com os parâmetros de rota, sem tocar em tipagem forte. */
async function mergeBody(
  c: { req: { json: () => Promise<unknown> } },
  extra: Record<string, string>,
): Promise<unknown> {
  const body: unknown = await c.req.json();
  if (typeof body !== "object" || body === null) {
    return extra;
  }
  return { ...body, ...extra };
}

/**
 * Rotas de workspaces e arquivos (Fase 3, seção 6). O papel vem da
 * organização dona do projeto; leitura de arquivos exige project.read,
 * escrita exige files.write e concorrência por hash no baseHash.
 */
export function workspaceRoutes(infra: Infrastructure): Hono {
  const routes = new Hono();

  routes.post("/v1/projects/:projectId/workspaces", async (c) => {
    const projectId = c.req.param("projectId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const { role } = await requireProjectRole(infra, projectId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      const body = await mergeBody(c, { projectId });
      return createWorkspace(ctx, body);
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 201);
  });

  routes.get("/v1/projects/:projectId/workspaces", async (c) => {
    const projectId = c.req.param("projectId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const { role } = await requireProjectRole(infra, projectId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      return listWorkspaces(ctx, { projectId });
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  return routes;
}

/** Resolve o papel do usuário sobre o projeto do workspace. */
async function requireWorkspaceRole(
  infra: Infrastructure,
  workspaceId: string,
  userId: string,
): Promise<Role> {
  const workspace = await infra.workspaces.findById(workspaceId);
  if (!workspace) {
    throw new NotFoundError("Workspace não encontrado.");
  }
  const { role } = await requireProjectRole(infra, workspace.projectId, userId);
  return role;
}

export function workspaceFileRoutes(infra: Infrastructure): Hono {
  const routes = new Hono();

  routes.get("/v1/workspaces/:workspaceId/files", async (c) => {
    const workspaceId = c.req.param("workspaceId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireWorkspaceRole(infra, workspaceId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      return listFiles(ctx, { workspaceId });
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  routes.get("/v1/workspaces/:workspaceId/file", async (c) => {
    const workspaceId = c.req.param("workspaceId");
    const path = c.req.query("path") ?? "";
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireWorkspaceRole(infra, workspaceId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      return readFile(ctx, { workspaceId, path });
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  routes.put("/v1/workspaces/:workspaceId/file", async (c) => {
    const workspaceId = c.req.param("workspaceId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireWorkspaceRole(infra, workspaceId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      const body = await mergeBody(c, { workspaceId });
      return saveFile(ctx, body);
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  routes.post("/v1/workspaces/:workspaceId/exec", async (c) => {
    const workspaceId = c.req.param("workspaceId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireWorkspaceRole(infra, workspaceId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      const body = await mergeBody(c, { workspaceId });
      return runCommand(ctx, body);
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  return routes;
}
