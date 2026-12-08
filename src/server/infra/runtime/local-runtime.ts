import "server-only";

import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";

import {
  ConflictError,
  InvalidInputError,
  NotFoundError,
} from "@/server/core/errors";
import type { FileEntryEntity } from "@/server/core/workspaces/entity";
import type { WorkspaceRuntime } from "@/server/core/workspaces/ports";

/**
 * Runtime local de workspace (Fase 3, ADR-0006): arquivos em fs sob a
 * raiz configurada, um diretório por workspace. Docker rootless troca
 * esta implementação na Fase 4 sem tocar no núcleo. Concorrência por
 * hash: escrever sem o hash do conteúdo lido vira 409.
 */
const IGNORED = new Set(["node_modules", ".git", ".next"]);

function hashOf(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

export function createLocalRuntime(root: string): WorkspaceRuntime {
  const base = resolve(root);

  function dirFor(workspaceId: string): string {
    return join(base, workspaceId);
  }

  /** Bloqueia fuga de diretório ("../", caminhos absolutos, links). */
  function safeJoin(workspaceId: string, relativePath: string): string {
    const dir = dirFor(workspaceId);
    const full = resolve(dir, relativePath);
    if (full !== dir && !full.startsWith(dir + sep)) {
      throw new InvalidInputError("Caminho fora do workspace.");
    }
    return full;
  }

  async function walk(
    dir: string,
    prefix: string,
    out: FileEntryEntity[],
  ): Promise<void> {
    const names = await readdir(dir).catch(() => []);
    for (const name of names) {
      if (IGNORED.has(name)) continue;
      const full = join(dir, name);
      const rel = prefix ? `${prefix}/${name}` : name;
      const info = await stat(full);
      if (info.isDirectory()) {
        await walk(full, rel, out);
      } else {
        const content = await readFile(full, "utf8");
        out.push({ path: rel, hash: hashOf(content), size: info.size });
      }
    }
  }

  return {
    async provision(workspaceId) {
      await mkdir(dirFor(workspaceId), { recursive: true });
      return `local:${workspaceId}`;
    },

    async listFiles(workspaceId) {
      const out: FileEntryEntity[] = [];
      await walk(dirFor(workspaceId), "", out);
      return out.sort((a, b) => a.path.localeCompare(b.path));
    },

    async readFile(workspaceId, path) {
      const full = safeJoin(workspaceId, path);
      const content = await readFile(full, "utf8").catch(() => null);
      if (content === null) {
        throw new NotFoundError("Arquivo não encontrado.");
      }
      return {
        path,
        hash: hashOf(content),
        size: Buffer.byteLength(content, "utf8"),
        content,
      };
    },

    async writeFile({ workspaceId, path, content, baseHash }) {
      const full = safeJoin(workspaceId, path);
      const current = await readFile(full, "utf8").catch(() => null);
      if (current === null && baseHash !== "") {
        throw new ConflictError(
          "O arquivo não existe mais — recarregue antes de salvar.",
        );
      }
      if (current !== null && hashOf(current) !== baseHash) {
        throw new ConflictError(
          "O arquivo mudou desde a última leitura — recarregue antes de salvar.",
        );
      }
      await mkdir(dirname(full), { recursive: true });
      await writeFile(full, content, "utf8");
      return {
        path,
        hash: hashOf(content),
        size: Buffer.byteLength(content, "utf8"),
        content,
      };
    },

    async dispose(workspaceId) {
      await rm(dirFor(workspaceId), { recursive: true, force: true });
    },
  };
}
