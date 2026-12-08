import { defineUseCase } from "@/server/core/context";

import { resolveWorkspaceWithProject, requireRepoUrl } from "./resolve-workspace";
import { gitWorkspaceInputSchema } from "./get-status";

/**
 * Envia a branch do workspace ao GitHub oficial (Fase 4). O broker emite
 * credencial de curta duração só depois que a política aprovou — humano
 * envia direto, IA pede aprovação humana (ADR-0008). Branch protegida
 * continua negada pelo GitHub (proteção dupla).
 */
export const pushBranch = defineUseCase({
  name: "git.push",
  operation: "git.push",
  permission: "git.push",
  input: gitWorkspaceInputSchema,
  async run(ctx, input) {
    const { workspace, project } = await resolveWorkspaceWithProject(ctx, input.workspaceId);
    const repoUrl = requireRepoUrl(project);

    const credential = await ctx.credentials.issue({
      orgId: project.orgId,
      purpose: "push",
    });
    const result = await ctx.git.push(workspace.id, {
      branch: workspace.branch,
      repoUrl,
      credential,
    });

    await ctx.audit.record({
      orgId: project.orgId,
      projectId: project.id,
      action: "git.pushed",
      target: `${workspace.branch} → ${repoUrl}`,
      actor: ctx.actor,
      metadata: {
        pushedCommits: result.pushedCommits,
        credentialSource: credential.source,
      },
    });

    return { branch: workspace.branch, remote: repoUrl, pushedCommits: result.pushedCommits };
  },
});
