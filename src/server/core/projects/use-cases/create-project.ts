import { defineUseCase } from "@/server/core/context";
import { ConflictError, NotFoundError } from "@/server/core/errors";
import { createProjectInputSchema, projectDtoSchema } from "@/shared/contracts/project";

/**
 * Cria um projeto dentro da organização do ator (política: humano
 * permitido; IA pede aprovação — seção 6.3). O clone/contêiner é Fase 3;
 * aqui nasce apenas o registro com branch padrão.
 */
export const createProject = defineUseCase({
  name: "projects.create",
  operation: "project.create",
  permission: "workspace.create",
  input: createProjectInputSchema,
  async run(ctx, input) {
    const organization = await ctx.organizations.findById(input.orgId);
    if (!organization) {
      throw new NotFoundError("Organização não encontrada.");
    }

    const existing = await ctx.projects.findBySlugInOrg(input.orgId, input.slug);
    if (existing) {
      throw new ConflictError(
        `Já existe um projeto com o identificador "${input.slug}" nesta organização.`,
      );
    }

    const project = await ctx.projects.create({
      orgId: input.orgId,
      name: input.name,
      slug: input.slug,
      description: input.description ?? "",
      defaultBranch: input.defaultBranch ?? "main",
    });

    await ctx.audit.record({
      orgId: input.orgId,
      projectId: project.id,
      action: "project.created",
      target: `${project.name} (${project.slug})`,
      actor: ctx.actor,
    });

    return projectDtoSchema.parse({
      id: project.id,
      orgId: project.orgId,
      name: project.name,
      slug: project.slug,
      description: project.description,
      defaultBranch: project.defaultBranch,
      createdAt: project.createdAt.toISOString(),
    });
  },
});
