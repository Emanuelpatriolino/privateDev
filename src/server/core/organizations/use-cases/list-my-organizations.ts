import { defineUseCase } from "@/server/core/context";
import type { MyOrganizationDto } from "@/shared/contracts/organization";
import { z } from "zod";

/**
 * Organizações do usuário autenticado (jornada pós-login da Fase 2).
 * Consulta do próprio ator: a autorização exige apenas identidade — o
 * papel listado é o da membership, não um escopo de operação.
 */
export const listMyOrganizations = defineUseCase({
  name: "organizations.listMine",
  permission: "project.read",
  input: z.undefined(),
  async run(ctx) {
    const memberships = await ctx.memberships.listByUser(ctx.actor.id);
    const organizations = await Promise.all(
      memberships.map(async (membership) => {
        const organization = await ctx.organizations.findById(membership.orgId);
        if (!organization) {
          return null;
        }
        const memberCount = await ctx.memberships.countByOrg(organization.id);
        const dto: MyOrganizationDto = {
          id: organization.id,
          name: organization.name,
          slug: organization.slug,
          createdAt: organization.createdAt.toISOString(),
          role: membership.role,
          memberCount,
        };
        return dto;
      }),
    );
    return organizations.filter((item): item is MyOrganizationDto => item !== null);
  },
});
