/**
 * Porta de execução de comandos (Fase 4, seção 6.6). O núcleo define o
 * contrato; implementações ficam na infra — local via child_process hoje,
 * `docker exec` no contêiner rootless na fatia seguinte (ADR-0006).
 */
export interface ExecResultEntity {
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
}

export interface ExecPort {
  run(input: {
    workspaceId: string;
    command: string;
    cwd?: string | undefined;
  }): Promise<ExecResultEntity>;
}
