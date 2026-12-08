import { defineUseCase } from "@/server/core/context";
import { z } from "zod";

import { resolveWorkspaceWithProject } from "./resolve-workspace";

/** Entrada comum das operações Git de workspace: só o id da rota. */
export const gitWorkspaceInputSchema = z.object({
  workspaceId: z.string().min(1),
});

/**
 * Status Git do workspace (Fase 4): branch, adiantado/atrás do remoto e
 * lista de mudanças não commitadas. Consulta — exige project.read e não
 * audita, como as demais leituras do núcleo.
 */
export const getGitStatus = defineUseCase({
  name: "git.status",
  permission: "project.read",
  input: gitWorkspaceInputSchema,
  async run(ctx, input) {
    const { workspace } = await resolveWorkspaceWithProject(ctx, input.workspaceId);
    return ctx.git.status(workspace.id);
  },
});
