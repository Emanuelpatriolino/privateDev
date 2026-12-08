import "server-only";

import { spawn } from "node:child_process";
import { join, resolve, sep } from "node:path";

import { InvalidInputError } from "@/server/core/errors";
import type { ExecPort, ExecResultEntity } from "@/server/core/exec/ports";

/**
 * Runtime de execução local (Fase 4, fatia 1): um processo por comando,
 * na raiz do workspace via shell. Sem contêiner ainda — rede não
 * restringida e timeout de 30s; Docker rootless com limites substitui
 * esta implementação sem tocar no núcleo (ADR-0006). Captura limitada
 * por stream para não estourar memória com saídas gigantes.
 */
const MAX_CAPTURE = 64 * 1024;
const TIMEOUT_MS = 30_000;

export function createLocalExec(root: string): ExecPort {
  const base = resolve(root);

  function dirFor(workspaceId: string, cwd?: string | undefined): string {
    const dir = join(base, workspaceId);
    const full = cwd ? resolve(dir, cwd) : dir;
    if (full !== dir && !full.startsWith(dir + sep)) {
      throw new InvalidInputError("Diretório fora do workspace.");
    }
    return full;
  }

  return {
    async run({ workspaceId, command, cwd }): Promise<ExecResultEntity> {
      const workdir = dirFor(workspaceId, cwd);
      const started = Date.now();

      const finished = await new Promise<{
        code: number | null;
        stdout: string;
        stderr: string;
      }>((resolvePromise) => {
        const child = spawn(command, {
          shell: true,
          cwd: workdir,
          timeout: TIMEOUT_MS,
          env: { ...process.env, TERM: "dumb", NO_COLOR: "1" },
        });
        let stdout = "";
        let stderr = "";
        child.stdout?.on("data", (chunk: Buffer) => {
          if (stdout.length < MAX_CAPTURE) stdout += chunk.toString("utf8");
        });
        child.stderr?.on("data", (chunk: Buffer) => {
          if (stderr.length < MAX_CAPTURE) stderr += chunk.toString("utf8");
        });
        child.on("error", () => resolvePromise({ code: 127, stdout, stderr }));
        child.on("close", (code) =>
          resolvePromise({ code: code ?? 0, stdout, stderr }),
        );
      });

      return {
        exitCode: finished.code ?? 0,
        stdout: finished.stdout.slice(0, MAX_CAPTURE),
        stderr: finished.stderr.slice(0, MAX_CAPTURE),
        durationMs: Date.now() - started,
      };
    },
  };
}
