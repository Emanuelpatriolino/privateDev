import { defineUseCase } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import { listWorkspacesInputSchema } from "@/shared/contracts/workspace";

/** Lista workspaces do projeto (leitura permitida a todos os papéis). */
export const listWorkspaces = defineUseCase({
  name: "workspaces.list",
  permission: "project.read",
  input: listWorkspacesInputSchema,
  async run(ctx, input) {
    const project = await ctx.projects.findById(input.projectId);
    if (!project) {
      throw new NotFoundError("Projeto não encontrado.");
    }
    const rows = await ctx.workspaces.listByProject(input.projectId);
    return rows.map((workspace) => ({
      id: workspace.id,
      projectId: workspace.projectId,
      ownerId: workspace.ownerId,
      ownerName: workspace.ownerName,
      branch: workspace.branch,
      status: workspace.status,
      containerRef: workspace.containerRef,
      createdAt: workspace.createdAt.toISOString(),
    }));
  },
});
