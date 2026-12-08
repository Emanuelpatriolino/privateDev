import { Hono } from "hono";

import { jsonError, withErrorHandling } from "@/server/adapters/http/errors";
import {
  buildContext,
  globalActor,
  requireMembershipRole,
  requireSessionUser,
} from "@/server/adapters/http/session";
import {
  createOrganization,
  inviteMember,
  listInvitations,
  listMembers,
  listMyOrganizations,
  removeMember,
  revokeInvitation,
  updateMemberRole,
} from "@/server/core";
import type { Infrastructure } from "@/server/infra/db";

/**
 * Rotas de organizações e membros (escopo /v1). Papel resolvido por
 * membership nas rotas escopadas; global apenas para fundar organização.
 */
export function organizationRoutes(infra: Infrastructure): Hono {
  const routes = new Hono();

  routes.post("/v1/organizations", async (c) => {
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const body: unknown = await c.req.json();
      const ctx = buildContext(infra, globalActor(user));
      return createOrganization(ctx, body);
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 201);
  });

  routes.get("/v1/me/organizations", async (c) => {
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const ctx = buildContext(infra, globalActor(user));
      return listMyOrganizations(ctx, undefined);
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  routes.get("/v1/organizations/:orgId/members", async (c) => {
    const orgId = c.req.param("orgId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireMembershipRole(infra, orgId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      return listMembers(ctx, { orgId });
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  return routes;
}

/** Une o corpo JSON com os parâmetros de rota, sem tocar em tipagem forte. */
async function mergeBody(c: { req: { json: () => Promise<unknown> } }, extra: Record<string, string>): Promise<unknown> {
  const body: unknown = await c.req.json();
  if (typeof body !== "object" || body === null) {
    return extra;
  }
  return { ...body, ...extra };
}

export function memberRoutes(infra: Infrastructure): Hono {
  const routes = new Hono();

  routes.post("/v1/organizations/:orgId/invitations", async (c) => {
    const orgId = c.req.param("orgId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireMembershipRole(infra, orgId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      const body = await mergeBody(c, { orgId });
      return inviteMember(ctx, body);
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 201);
  });

  routes.get("/v1/organizations/:orgId/invitations", async (c) => {
    const orgId = c.req.param("orgId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireMembershipRole(infra, orgId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      return listInvitations(ctx, { orgId });
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  routes.delete("/v1/organizations/:orgId/invitations/:invitationId", async (c) => {
    const orgId = c.req.param("orgId");
    const invitationId = c.req.param("invitationId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireMembershipRole(infra, orgId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      return revokeInvitation(ctx, { orgId, invitationId });
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  routes.patch("/v1/organizations/:orgId/members/:membershipId", async (c) => {
    const orgId = c.req.param("orgId");
    const membershipId = c.req.param("membershipId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireMembershipRole(infra, orgId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      const body = await mergeBody(c, { orgId, membershipId });
      return updateMemberRole(ctx, body);
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  routes.delete("/v1/organizations/:orgId/members/:membershipId", async (c) => {
    const orgId = c.req.param("orgId");
    const membershipId = c.req.param("membershipId");
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const role = await requireMembershipRole(infra, orgId, user.id);
      const ctx = buildContext(infra, { ...globalActor(user), role });
      return removeMember(ctx, { orgId, membershipId });
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  return routes;
}
