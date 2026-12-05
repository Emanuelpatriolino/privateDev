import { defineUseCase } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import { listMembersInputSchema } from "@/shared/contracts/organization";

/** Lista membros da organização (leitura permitida a todos os papéis). */
export const listMembers = defineUseCase({
  name: "members.list",
  permission: "project.read",
  input: listMembersInputSchema,
  async run(ctx, input) {
    const organization = await ctx.organizations.findById(input.orgId);
    if (!organization) {
      throw new NotFoundError("Organização não encontrada.");
    }
    const members = await ctx.memberships.listByOrg(input.orgId);
    return members.map((membership) => ({
      id: membership.id,
      orgId: membership.orgId,
      userId: membership.userId,
      userName: membership.userName,
      userEmail: membership.userEmail,
      role: membership.role,
      createdAt: membership.createdAt.toISOString(),
    }));
  },
});
