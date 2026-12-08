import { z } from "zod";

/**
 * Contratos de execução de comandos (Fase 4, seção 6.6). Um comando por
 * requisição; saída capturada com limites. WebSocket com xterm ao vivo
 * e sessões persistentes são a fatia seguinte da Fase 4.
 */

export const runCommandInputSchema = z.object({
  workspaceId: z.string().min(1),
  command: z
    .string()
    .min(1, "Informe o comando")
    .max(500, "Comando muito longo"),
  /** Relativo à raiz do workspace; valida contra fuga de diretório. */
  cwd: z.string().max(200).optional(),
});

export const execResultDtoSchema = z.object({
  exitCode: z.number().int(),
  stdout: z.string().max(65_536),
  stderr: z.string().max(65_536),
  durationMs: z.number().int().min(0),
});

export type RunCommandInput = z.infer<typeof runCommandInputSchema>;
export type ExecResultDto = z.infer<typeof execResultDtoSchema>;
