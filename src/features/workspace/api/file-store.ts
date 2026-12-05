import { FILE_CONTENTS, FILE_TREE, flattenFiles } from "@/mocks/files";
import type { FileNode } from "@/shared/types/core";

export interface FileRecord {
  path: string;
  content: string;
  baseHash: string;
}

export type SaveResult =
  | { ok: true; baseHash: string }
  | { ok: false; conflict: true; currentBaseHash: string };

/**
 * Serviço de arquivos em memória (FakeRuntime da fase frontend).
 * Módulo neutro: pode ser importado por Server Components e pelo cliente.
 * Mantém as mesmas formas que o backend real vai expor: leitura por caminho,
 * escrita com concorrência por baseHash e busca.
 */
const mutableContents = new Map<string, FileRecord>(
  Object.entries(FILE_CONTENTS).map(([path, record]) => [
    path,
    { path, content: record.content, baseHash: record.baseHash },
  ]),
);

export function readFile(path: string): FileRecord | undefined {
  return mutableContents.get(path);
}

export function saveFile(
  path: string,
  content: string,
  baseHash: string,
): SaveResult {
  const current = mutableContents.get(path);
  if (!current) {
    const nextHash = `h2-${path.split("/").at(-1) ?? "file"}-${Date.now()}`;
    mutableContents.set(path, { path, content, baseHash: nextHash });
    return { ok: true, baseHash: nextHash };
  }
  if (current.baseHash !== baseHash) {
    return { ok: false, conflict: true, currentBaseHash: current.baseHash };
  }
  const nextHash = `h2-${path.split("/").at(-1) ?? "file"}-${Date.now()}`;
  mutableContents.set(path, { path, content, baseHash: nextHash });
  return { ok: true, baseHash: nextHash };
}

export function simulateExternalChange(path: string): string {
  const current = mutableContents.get(path);
  if (!current) return "";
  const nextHash = `h3-${Date.now()}`;
  const updated = `${current.content}\n// editado por Claude (Ana) às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}\n`;
  mutableContents.set(path, { path, content: updated, baseHash: nextHash });
  return nextHash;
}

export function searchFiles(term: string): FileNode[] {
  const normalized = term.trim().toLowerCase();
  if (!normalized) return [];
  return flattenFiles(FILE_TREE).filter(
    (node) =>
      node.type === "file" && node.path.toLowerCase().includes(normalized),
  );
}
