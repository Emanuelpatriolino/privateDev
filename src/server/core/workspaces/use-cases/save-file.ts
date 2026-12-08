import { defineUseCase, type UseCaseContext } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import { saveFileInputSchema } from "@/shared/contracts/workspace";

/**
 * Salva um arquivo com concorrência por hash (seção 6.4 do plano):
 * o cliente envia o baseHash do conteúdo que leu; se o disco divergiu,
 * outro ator escreveu primeiro e o caso de uso recusa (409). Salvar
 * nunca commita — commit e push são controles separados.
 */
export const saveFile = defineUseCase({
  name: "workspaces.files.save",
  permission: "files.write",
  input: saveFileInputSchema,
  async run(ctx, input) {
    const workspace = await ctx.workspaces.findById(input.workspaceId);
    if (!workspace) {
      throw new NotFoundError("Workspace não encontrado.");
    }
    const file = await ctx.runtime.writeFile({
      workspaceId: workspace.id,
      path: input.path,
      content: input.content,
      baseHash: input.baseHash,
    });

    await ctx.audit.record({
      orgId: await orgIdOf(ctx, workspace),
      projectId: workspace.projectId,
      action: "file.saved",
      target: `${input.path} em ${workspace.branch}`,
      actor: ctx.actor,
    });

    return {
      path: file.path,
      hash: file.hash,
      size: file.size,
      content: file.content,
    };
  },
});

/** Resolve a organização do projeto para o registro de auditoria. */
async function orgIdOf(
  ctx: UseCaseContext,
  workspace: { projectId: string },
): Promise<string> {
  const project = await ctx.projects.findById(workspace.projectId);
  if (!project) {
    throw new NotFoundError("Projeto do workspace não encontrado.");
  }
  return project.orgId;
}
