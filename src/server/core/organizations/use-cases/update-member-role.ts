import { defineUseCase } from "@/server/core/context";
import { ConflictError, NotFoundError } from "@/server/core/errors";
import type { MembershipEntity } from "@/server/core/organizations/entity";
import { updateMemberRoleInputSchema } from "@/shared/contracts/organization";

/**
 * Muda o papel de um membro (seção 6.2). Regras: só owner promove a
 * owner; a organização nunca fica sem owner; auditoria registra quem
 * decidiu, com o ator completo.
 */
export const updateMemberRole = defineUseCase({
  name: "members.update_role",
  operation: "member.role.change",
  permission: "team.manage",
  input: updateMemberRoleInputSchema,
  async run(ctx, input) {
    const membership = await ctx.memberships.findById(input.membershipId);
    if (!membership || membership.orgId !== input.orgId) {
      throw new NotFoundError("Membro não encontrado nesta organização.");
    }
    if (membership.role === input.role) {
      return toDto(membership);
    }

    if (input.role === "owner" && ctx.actor.role !== "owner") {
      throw new ConflictError("Somente Owner promove a Owner.");
    }
    if (membership.role === "owner" && input.role !== "owner") {
      const owners = await ctx.memberships.countByOrgAndRole(
        input.orgId,
        "owner",
      );
      if (owners <= 1) {
        throw new ConflictError("A organização precisa de pelo menos um Owner.");
      }
    }

    const updated = await ctx.memberships.updateRole(
      input.membershipId,
      input.role,
    );

    await ctx.audit.record({
      orgId: input.orgId,
      action: "member.role_changed",
      target: `${updated.userName}: ${membership.role} → ${input.role}`,
      actor: ctx.actor,
    });

    return toDto(updated);
  },
});

function toDto(membership: MembershipEntity) {
  return {
    id: membership.id,
    orgId: membership.orgId,
    userId: membership.userId,
    userName: membership.userName,
    userEmail: membership.userEmail,
    role: membership.role,
    createdAt: membership.createdAt.toISOString(),
  };
}
