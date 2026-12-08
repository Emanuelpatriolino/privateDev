import { defineUseCase } from "@/server/core/context";

import { resolveWorkspaceWithProject, requireRepoUrl } from "./resolve-workspace";
import { gitWorkspaceInputSchema } from "./get-status";

/**
 * Status de CI do último commit da branch (Fase 4, "CI visível"): leitura
 * no provedor via credencial efêmera de leitura. CI/CD em si fica fora da
 * plataforma (Actions/Vercel) — a PrivateDev só observa e exibe.
 */
export const getCommitStatus = defineUseCase({
  name: "git.ci.status",
  permission: "project.read",
  input: gitWorkspaceInputSchema,
  async run(ctx, input) {
    const { workspace, project } = await resolveWorkspaceWithProject(ctx, input.workspaceId);
    const repoUrl = requireRepoUrl(project);

    const credential = await ctx.credentials.issue({
      orgId: project.orgId,
      purpose: "pull",
    });
    return ctx.provider.commitStatus({
      repoUrl,
      ref: workspace.branch,
      credential,
    });
  },
});
