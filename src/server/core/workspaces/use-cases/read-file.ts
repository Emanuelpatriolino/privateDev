import { defineUseCase } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import { readFileInputSchema } from "@/shared/contracts/workspace";

/** Lê um arquivo do workspace com o hash atual (base para o salvar). */
export const readFile = defineUseCase({
  name: "workspaces.files.read",
  permission: "project.read",
  input: readFileInputSchema,
  async run(ctx, input) {
    const workspace = await ctx.workspaces.findById(input.workspaceId);
    if (!workspace) {
      throw new NotFoundError("Workspace não encontrado.");
    }
    const file = await ctx.runtime.readFile(workspace.id, input.path);
    return {
      path: file.path,
      hash: file.hash,
      size: file.size,
      content: file.content,
    };
  },
});
