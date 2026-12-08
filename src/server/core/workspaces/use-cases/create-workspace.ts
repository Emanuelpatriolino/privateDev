import { defineUseCase } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import { createWorkspaceInputSchema } from "@/shared/contracts/workspace";

/**
 * Cria um workspace isolado para o ator no projeto (Fase 3, seção 6).
 * O provisionamento acontece na porta WorkspaceRuntime — fs local hoje,
 * contêiner rootless na Fase 4. Branch padrão é a do projeto.
 */
export const createWorkspace = defineUseCase({
  name: "workspaces.create",
  operation: "workspace.create",
  permission: "workspace.create",
  input: createWorkspaceInputSchema,
  async run(ctx, input) {
    const project = await ctx.projects.findById(input.projectId);
    if (!project) {
      throw new NotFoundError("Projeto não encontrado.");
    }

    const workspace = await ctx.workspaces.create({
      projectId: project.id,
      ownerId: ctx.actor.id,
      ownerName: ctx.actor.name,
      branch: input.branch ?? project.defaultBranch,
      containerRef: null,
    });

    const containerRef = await ctx.runtime.provision(workspace.id);
    const ready = await ctx.workspaces.attachRef(workspace.id, containerRef);

    await ctx.audit.record({
      orgId: project.orgId,
      projectId: project.id,
      action: "workspace.created",
      target: `${ready.branch} (${ctx.actor.name})`,
      actor: ctx.actor,
    });

    return {
      id: ready.id,
      projectId: ready.projectId,
      ownerId: ready.ownerId,
      ownerName: ready.ownerName,
      branch: ready.branch,
      status: ready.status,
      containerRef: ready.containerRef,
      createdAt: ready.createdAt.toISOString(),
    };
  },
});
