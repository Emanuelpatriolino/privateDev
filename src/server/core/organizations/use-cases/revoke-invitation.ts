import { defineUseCase } from "@/server/core/context";
import { ConflictError, NotFoundError } from "@/server/core/errors";
import { revokeInvitationInputSchema } from "@/shared/contracts/organization";

/**
 * Revoga um convite pendente (Fase 2). O registro é removido: o link
 * de aceite deixa de resolver no mesmo instante e fica registrado na
 * auditoria. Convite já consumido não se revoga — virou membership.
 */
export const revokeInvitation = defineUseCase({
  name: "invitations.revoke",
  operation: "invitation.revoke",
  permission: "team.manage",
  input: revokeInvitationInputSchema,
  async run(ctx, input) {
    const organization = await ctx.organizations.findById(input.orgId);
    if (!organization) {
      throw new NotFoundError("Organização não encontrada.");
    }
    const invitation = await ctx.invitations.findById(input.invitationId);
    if (!invitation || invitation.orgId !== input.orgId) {
      throw new NotFoundError("Convite não encontrado.");
    }
    if (invitation.consumedAt !== null) {
      throw new ConflictError(
        "Convite já utilizado — para reverter, remova o membro na equipe.",
      );
    }
    await ctx.invitations.revoke(invitation.id);
    await ctx.audit.record({
      orgId: input.orgId,
      action: "invitation.revoked",
      target: `${invitation.email} (${invitation.role})`,
      actor: ctx.actor,
    });
    return { revoked: true as const };
  },
});
