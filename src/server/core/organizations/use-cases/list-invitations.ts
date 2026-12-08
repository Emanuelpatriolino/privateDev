import { defineUseCase } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import { listInvitationsInputSchema } from "@/shared/contracts/organization";

/**
 * Lista convites pendentes da organização (painel da equipe, Fase 2).
 * Exige team.manage: e-mails de quem foi convidado são dados sensíveis.
 * O token em claro e o hash nunca aparecem na listagem — revogação
 * acontece por id, e o aceite só por link com token.
 */
export const listInvitations = defineUseCase({
  name: "invitations.list",
  permission: "team.manage",
  input: listInvitationsInputSchema,
  async run(ctx, input) {
    const organization = await ctx.organizations.findById(input.orgId);
    if (!organization) {
      throw new NotFoundError("Organização não encontrada.");
    }
    const rows = await ctx.invitations.listPendingByOrg(input.orgId);
    return rows.map((invitation) => ({
      id: invitation.id,
      orgId: invitation.orgId,
      email: invitation.email,
      role: invitation.role,
      expiresAt: invitation.expiresAt.toISOString(),
      createdAt: invitation.createdAt.toISOString(),
    }));
  },
});
