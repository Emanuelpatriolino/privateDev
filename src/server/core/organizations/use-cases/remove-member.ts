import { defineUseCase } from "@/server/core/context";
import { ConflictError, NotFoundError } from "@/server/core/errors";
import { removeMemberInputSchema } from "@/shared/contracts/organization";

/**
 * Remove um membro da organização. Guardas: a organização nunca fica sem
 * owner; remover a si mesmo exige outro owner restante. Auditoria registra
 * a saída com o ator completo.
 */
export const removeMember = defineUseCase({
  name: "members.remove",
  operation: "member.remove",
  permission: "team.manage",
  input: removeMemberInputSchema,
  async run(ctx, input) {
    const membership = await ctx.memberships.findById(input.membershipId);
    if (!membership || membership.orgId !== input.orgId) {
      throw new NotFoundError("Membro não encontrado nesta organização.");
    }

    if (membership.role === "owner") {
      const owners = await ctx.memberships.countByOrgAndRole(
        input.orgId,
        "owner",
      );
      if (owners <= 1) {
        throw new ConflictError(
          "Transfira o papel de Owner antes de remover o último Owner.",
        );
      }
    }

    await ctx.memberships.remove(input.membershipId);

    await ctx.audit.record({
      orgId: input.orgId,
      action: "member.removed",
      target: `${membership.userName} (${membership.role})`,
      actor: ctx.actor,
    });

    return { removed: true, membershipId: input.membershipId };
  },
});
