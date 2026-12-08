import { defineUseCase } from "@/server/core/context";

import { commitChangesInputSchema } from "@/shared/contracts/git";

import { resolveWorkspaceWithProject } from "./resolve-workspace";

/**
 * Commita as mudanças do workspace (Fase 4). Salvar ≠ Commit: o commit
 * registra a versão no Git local e não envia nada ao remoto — push é
 * outro caso de uso, com broker de credenciais e política própria.
 * Humano commita direto; IA pede aprovação (seção 6.3).
 */
export const commitChanges = defineUseCase({
  name: "git.commit",
  operation: "git.commit",
  permission: "git.commit",
  input: commitChangesInputSchema,
  async run(ctx, input) {
    const { workspace, project } = await resolveWorkspaceWithProject(ctx, input.workspaceId);

    const result = await ctx.git.commit(workspace.id, {
      message: input.message,
      author: { name: ctx.actor.name, email: ctx.actor.email ?? `${ctx.actor.id}@privatedev.local` },
    });

    await ctx.audit.record({
      orgId: project.orgId,
      projectId: project.id,
      action: "git.committed",
      target: `${input.message} (${workspace.branch})`,
      actor: ctx.actor,
      metadata: {
        hash: result.hash,
        changedFiles: result.changedFiles,
      },
    });

    return { hash: result.hash, message: input.message, changedFiles: result.changedFiles };
  },
});
