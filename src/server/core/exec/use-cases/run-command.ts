import { defineUseCase } from "@/server/core/context";
import { NotFoundError } from "@/server/core/errors";
import { runCommandInputSchema } from "@/shared/contracts/exec";

/**
 * Executa um comando no runtime do workspace (Fase 4, seção 6.6).
 * Exige terminal.use. A saída é capturada com limites — o terminal do
 * cliente renderiza o que volta. Comando executado nunca altera Git:
 * commit e push seguem portas próprias (salvar ≠ commit ≠ push).
 */
export const runCommand = defineUseCase({
  name: "command.run",
  operation: "command.run",
  permission: "terminal.use",
  input: runCommandInputSchema,
  async run(ctx, input) {
    const workspace = await ctx.workspaces.findById(input.workspaceId);
    if (!workspace) {
      throw new NotFoundError("Workspace não encontrado.");
    }
    const project = await ctx.projects.findById(workspace.projectId);
    if (!project) {
      throw new NotFoundError("Projeto do workspace não encontrado.");
    }

    const result = await ctx.exec.run({
      workspaceId: workspace.id,
      command: input.command,
      ...(input.cwd ? { cwd: input.cwd } : {}),
    });

    await ctx.audit.record({
      orgId: project.orgId,
      projectId: project.id,
      action: "command.run",
      target: `${input.command} (${workspace.branch})`,
      actor: ctx.actor,
      metadata: {
        exitCode: result.exitCode,
        durationMs: result.durationMs,
      },
    });

    return result;
  },
});
