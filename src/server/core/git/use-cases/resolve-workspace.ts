import type { UseCaseContext } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import type { ProjectEntity } from "@/server/core/projects/entity";
import type { WorkspaceEntity } from "@/server/core/workspaces/entity";

/**
 * Resolve workspace e projeto dono (padrão dos casos de uso de
 * workspace). Erros de alvo inexistente ficam no núcleo — a borda HTTP
 * só converte para 404.
 */
export async function resolveWorkspaceWithProject(
  ctx: UseCaseContext,
  workspaceId: string,
): Promise<{ workspace: WorkspaceEntity; project: ProjectEntity }> {
  const workspace = await ctx.workspaces.findById(workspaceId);
  if (!workspace) {
    throw new NotFoundError("Workspace não encontrado.");
  }
  const project = await ctx.projects.findById(workspace.projectId);
  if (!project) {
    throw new NotFoundError("Projeto do workspace não encontrado.");
  }
  return { workspace, project };
}

/** Push, sync e PR exigem repositório remoto configurado no projeto. */
export function requireRepoUrl(project: ProjectEntity): string {
  if (!project.repoUrl) {
    throw new NotFoundError(
      "Repositório remoto não configurado neste projeto — defina repoUrl para usar Git.",
    );
  }
  return project.repoUrl;
}
