"use client";

import { api } from "@/lib/api/api-client";
import type { ExecResultDto } from "@/shared/contracts/exec";

/**
 * Execução real de comandos via API (Fase 4, fatia 1): um POST por
 * comando, saída capturada pelo runtime. WebSocket com xterm ao vivo é
 * a fatia seguinte; o terminal do cliente já fala com o backend real.
 */
export function runWorkspaceCommand(
  workspaceId: string,
  command: string,
  cwd?: string,
): Promise<ExecResultDto | { error: string }> {
  // 202 (pendência de aprovação) volta como { error } — a UI decide.
  return api.post<ExecResultDto | { error: string }>(
    `/api/v1/workspaces/${workspaceId}/exec`,
    {
      command,
      ...(cwd ? { cwd } : {}),
    },
  );
}
