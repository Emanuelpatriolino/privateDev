import { defineUseCase } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import { listFilesInputSchema } from "@/shared/contracts/workspace";

/**
 * Lista os arquivos do workspace (árvore plana com hash por arquivo).
 * O hash vem do runtime e alimenta a concorrência por hash no salvar.
 */
export const listFiles = defineUseCase({
  name: "workspaces.files.list",
  permission: "project.read",
  input: listFilesInputSchema,
  async run(ctx, input) {
    const workspace = await ctx.workspaces.findById(input.workspaceId);
    if (!workspace) {
      throw new NotFoundError("Workspace não encontrado.");
    }
    const entries = await ctx.runtime.listFiles(workspace.id);
    return entries.map((entry) => ({
      path: entry.path,
      hash: entry.hash,
      size: entry.size,
    }));
  },
});
