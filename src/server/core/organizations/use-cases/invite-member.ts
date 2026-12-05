import { defineUseCase } from "@/server/core/context";
import { ConflictError, NotFoundError } from "@/server/core/errors";
import { inviteMemberInputSchema } from "@/shared/contracts/organization";

const DEFAULT_INVITE_DAYS = 7;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Convida um colaborador por e-mail com papel e expiração (seção 9:
 * Invitation com hash do token). O token em claro só existe no retorno —
 * o banco guarda apenas o hash. Papel "owner" não é convidável: owner
 * nasce da criação da organização ou da troca de papel por um owner.
 */
export const inviteMember = defineUseCase({
  name: "members.invite",
  operation: "member.invite",
  permission: "team.manage",
  input: inviteMemberInputSchema,
  async run(ctx, input) {
    const organization = await ctx.organizations.findById(input.orgId);
    if (!organization) {
      throw new NotFoundError("Organização não encontrada.");
    }

    const pending = await ctx.invitations.findByEmailAndOrg(
      input.email,
      input.orgId,
    );
    if (pending && pending.consumedAt === null) {
      throw new ConflictError(
        `Já existe um convite pendente para ${input.email} nesta organização.`,
      );
    }

    const days = input.expiresInDays ?? DEFAULT_INVITE_DAYS;
    const token = ctx.tokens.generate();
    const invitation = await ctx.invitations.create({
      orgId: input.orgId,
      email: input.email,
      role: input.role,
      tokenHash: ctx.tokens.hash(token),
      expiresAt: new Date(ctx.now().getTime() + days * MS_PER_DAY),
    });

    await ctx.audit.record({
      orgId: input.orgId,
      action: "member.invited",
      target: `${input.email} (${input.role})`,
      actor: ctx.actor,
    });

    return {
      invitationId: invitation.id,
      email: invitation.email,
      role: invitation.role,
      expiresAt: invitation.expiresAt.toISOString(),
      token,
    };
  },
});
