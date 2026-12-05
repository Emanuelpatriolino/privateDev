import { defineUseCase } from "@/server/core/context";
import { ConflictError } from "@/server/core/errors";
import {
  createOrganizationInputSchema,
  organizationDtoSchema,
} from "@/shared/contracts/organization";

/**
 * Cria a organização e registra o criador como owner (seção 6.2). O slug
 * é global: usado no escopo de todas as consultas para isolamento. O
 * usuário da sessão já existe (Better Auth) e é conectado à membership.
 */
export const createOrganization = defineUseCase({
  name: "organizations.create",
  operation: "organization.create",
  permission: "team.manage",
  input: createOrganizationInputSchema,
  async run(ctx, input) {
    const existing = await ctx.organizations.findBySlug(input.slug);
    if (existing) {
      throw new ConflictError(`Identificador "${input.slug}" já está em uso.`);
    }

    const organization = await ctx.organizations.create({
      name: input.name,
      slug: input.slug,
    });

    await ctx.memberships.create({
      orgId: organization.id,
      userId: ctx.actor.id,
      role: "owner",
    });

    await ctx.audit.record({
      orgId: organization.id,
      action: "organization.created",
      target: organization.slug,
      actor: ctx.actor,
    });

    return organizationDtoSchema.parse({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      createdAt: organization.createdAt.toISOString(),
    });
  },
});
