import { defineUseCase } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import {
  getProjectInputSchema,
  listProjectsInputSchema,
  projectDtoSchema,
} from "@/shared/contracts/project";

function toDto(project: {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  description: string;
  defaultBranch: string;
  createdAt: Date;
}) {
  return projectDtoSchema.parse({
    id: project.id,
    orgId: project.orgId,
    name: project.name,
    slug: project.slug,
    description: project.description,
    defaultBranch: project.defaultBranch,
    createdAt: project.createdAt.toISOString(),
  });
}

/** Lista os projetos da organização (isolamento por orgId). */
export const listProjects = defineUseCase({
  name: "projects.list",
  permission: "project.read",
  input: listProjectsInputSchema,
  async run(ctx, input) {
    const projects = await ctx.projects.listByOrg(input.orgId);
    return projects.map(toDto);
  },
});

/** Detalhe de um projeto sempre dentro da organização do ator. */
export const getProject = defineUseCase({
  name: "projects.get",
  permission: "project.read",
  input: getProjectInputSchema,
  async run(ctx, input) {
    const project = await ctx.projects.findById(input.projectId);
    if (!project) {
      throw new NotFoundError("Projeto não encontrado.");
    }
    return toDto(project);
  },
});
