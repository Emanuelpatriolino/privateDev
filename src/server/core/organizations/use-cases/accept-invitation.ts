import { defineUseCase } from "@/server/core/context";
import { ConflictError, NotFoundError, PermissionDeniedError } from "@/server/core/errors";
import type { AcceptInvitationOutput } from "@/shared/contracts/organization";
import { acceptInvitationInputSchema } from "@/shared/contracts/organization";

/**
 * Aceita um convite (jornada da Fase 2): identidade da sessão + token em
 * claro. O banco guarda só o hash; o token de 256 bits é a única chave de
 * consulta. O e-mail da sessão precisa bater com o e-mail convidado —
 * convite é pessoal. Consumir o convite e criar a membership acontecem no
 * mesmo fluxo; a auditoria registra a entrada com o ator completo.
 */
export const acceptInvitation = defineUseCase({
  name: "members.acceptInvitation",
  permission: "project.read",
  input: acceptInvitationInputSchema,
  async run(ctx, input) {
    const tokenHash = ctx.tokens.hash(input.token);
    const invitation = await ctx.invitations.findByTokenHash(tokenHash);
    if (!invitation || invitation.expiresAt.getTime() <= ctx.now().getTime()) {
      throw new NotFoundError("Convite inválido ou expirado.");
    }
    if (invitation.consumedAt !== null) {
      throw new ConflictError("Este convite já foi utilizado.");
    }
    if (ctx.actor.email !== invitation.email) {
      throw new PermissionDeniedError(
        `Este convite foi emitido para ${invitation.email}. Entre com esse e-mail.`,
      );
    }

    const existing = await ctx.memberships.findByOrgAndUser(
      invitation.orgId,
      ctx.actor.id,
    );
    if (existing) {
      throw new ConflictError("Você já é membro desta organização.");
    }
    const organization = await ctx.organizations.findById(invitation.orgId);
    if (!organization) {
      throw new NotFoundError("Organização do convite não encontrada.");
    }

    const membership = await ctx.memberships.create({
      orgId: invitation.orgId,
      userId: ctx.actor.id,
      role: invitation.role,
    });
    await ctx.invitations.markConsumed(invitation.id, ctx.now());

    await ctx.audit.record({
      orgId: invitation.orgId,
      action: "member.joined",
      target: `${ctx.actor.email} (${invitation.role})`,
      actor: ctx.actor,
    });

    return {
      organizationId: organization.id,
      organizationName: organization.name,
      role: membership.role,
    } satisfies AcceptInvitationOutput;
  },
});
