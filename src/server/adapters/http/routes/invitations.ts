import { Hono } from "hono";

import { jsonError, withErrorHandling } from "@/server/adapters/http/errors";
import {
  buildContext,
  globalActor,
  requireSessionUser,
} from "@/server/adapters/http/session";
import { acceptInvitation } from "@/server/core";
import type { Infrastructure } from "@/server/infra/db";
import type { InvitationPreviewDto } from "@/shared/contracts/organization";

/**
 * Rotas de convites da jornada pós-login (Fase 2). A prévia é pública:
 * o token de 256 bits é a única chave de consulta e o banco guarda apenas
 * o hash — não há listagem nem enumeração. Aceitar exige sessão.
 */
export function invitationRoutes(infra: Infrastructure): Hono {
  const routes = new Hono();

  routes.get("/v1/invitations/:token", async (c) => {
    const token = c.req.param("token");
    if (token.length < 16) {
      return c.json({ valid: false, reason: "Token inválido." } satisfies InvitationPreviewDto, 200);
    }
    const tokenHash = infra.tokens.hash(token);
    const invitation = await infra.invitations.findByTokenHash(tokenHash);
    if (!invitation) {
      return c.json(
        { valid: false, reason: "Convite não encontrado." } satisfies InvitationPreviewDto,
        404,
      );
    }
    const organization = await infra.organizations.findById(invitation.orgId);
    const expired = invitation.expiresAt.getTime() <= Date.now();
    const valid = !expired && invitation.consumedAt === null;
    const preview: InvitationPreviewDto = {
      email: invitation.email,
      role: invitation.role,
      organizationName: organization?.name ?? "",
      expiresAt: invitation.expiresAt.toISOString(),
      valid,
      reason: valid
        ? undefined
        : invitation.consumedAt
          ? "Este convite já foi utilizado."
          : "Este convite expirou.",
    };
    return c.json(preview, 200);
  });

  routes.post("/v1/invitations/accept", async (c) => {
    const guard = await withErrorHandling(async () => {
      const user = await requireSessionUser(c);
      if (user instanceof Response) return user;
      const ctx = buildContext(infra, globalActor(user));
      const body: unknown = await c.req.json();
      return acceptInvitation(ctx, body);
    });
    if (!guard.ok) return jsonError(guard.status, guard.body);
    if (guard.data instanceof Response) return guard.data;
    return c.json(guard.data, 200);
  });

  return routes;
}
