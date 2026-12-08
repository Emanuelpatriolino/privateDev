import { defineUseCase } from "@/server/core/context";

import { createPullRequestInputSchema } from "@/shared/contracts/git";

import { resolveWorkspaceWithProject, requireRepoUrl } from "./resolve-workspace";

/**
 * Abre Pull Request no GitHub (Fase 4): head é a branch do workspace,
 * base é a branch padrão do projeto. Usa a mesma credencial efêmera do
 * push via broker; a operação segue a política de push (IA pede
 * aprovação). Revisão e aprovação humanas continuam no GitHub/painel.
 */
export const createPullRequest = defineUseCase({
  name: "git.pull-request",
  operation: "git.push",
  permission: "git.push",
  input: createPullRequestInputSchema,
  async run(ctx, input) {
    const { workspace, project } = await resolveWorkspaceWithProject(ctx, input.workspaceId);
    const repoUrl = requireRepoUrl(project);

    const credential = await ctx.credentials.issue({
      orgId: project.orgId,
      purpose: "push",
    });
    const pr = await ctx.provider.openPullRequest({
      repoUrl,
      head: workspace.branch,
      base: project.defaultBranch,
      title: input.title,
      ...(input.body ? { body: input.body } : {}),
      credential,
    });

    await ctx.audit.record({
      orgId: project.orgId,
      projectId: project.id,
      action: "git.pull-request",
      target: `#${pr.number} ${input.title} (${workspace.branch} → ${project.defaultBranch})`,
      actor: ctx.actor,
      metadata: { url: pr.url },
    });

    return pr;
  },
});
