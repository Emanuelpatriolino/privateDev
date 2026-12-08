import { defineUseCase } from "@/server/core/context";

import { resolveWorkspaceWithProject, requireRepoUrl } from "./resolve-workspace";
import { gitWorkspaceInputSchema } from "./get-status";

/**
 * Sincroniza o workspace com o remoto (Fase 4): fetch + merge fast-forward
 * da branch. Mudanças locais não commitadas bloqueiam? Não — o merge só
 * toca em arquivos limpos? O Git recusa merge com árvore suja em arquivos
 * conflitantes; erro vira ConflictError na infra. Escrita no workspace:
 * exige files.write; IA pede aprovação.
 */
export const syncBranch = defineUseCase({
  name: "git.sync",
  operation: "git.sync",
  permission: "files.write",
  input: gitWorkspaceInputSchema,
  async run(ctx, input) {
    const { workspace, project } = await resolveWorkspaceWithProject(ctx, input.workspaceId);
    const repoUrl = requireRepoUrl(project);

    const credential = await ctx.credentials.issue({
      orgId: project.orgId,
      purpose: "pull",
    });
    const result = await ctx.git.sync(workspace.id, {
      branch: workspace.branch,
      repoUrl,
      credential,
    });

    await ctx.audit.record({
      orgId: project.orgId,
      projectId: project.id,
      action: "git.synced",
      target: `${workspace.branch} ← ${repoUrl}`,
      actor: ctx.actor,
      metadata: { pulledCommits: result.pulledCommits },
    });

    return { branch: workspace.branch, pulledCommits: result.pulledCommits };
  },
});
