import type {
  FileContentEntity,
  FileEntryEntity,
  WorkspaceEntity,
} from "@/server/core/workspaces/entity";

/**
 * Portas de workspace (Fase 3). O repositório guarda metadados (Prisma);
 * o runtime materializa arquivos (ADR-0006: Docker rootless na Fase 4,
 * fs local na Fase 3 — trocar a implementação não toca no núcleo).
 */
export interface WorkspaceRepository {
  create(input: {
    projectId: string;
    ownerId: string;
    ownerName: string;
    branch: string;
    containerRef: string | null;
  }): Promise<WorkspaceEntity>;
  /** Grava a referência do runtime após o provisionamento. */
  attachRef(workspaceId: string, containerRef: string): Promise<WorkspaceEntity>;
  findById(workspaceId: string): Promise<WorkspaceEntity | null>;
  listByProject(projectId: string): Promise<WorkspaceEntity[]>;
}

export interface WorkspaceRuntime {
  /** Provisiona o isolamento e devolve a referência (containerRef). */
  provision(workspaceId: string): Promise<string>;
  /** Árvore plana de arquivos (cliente monta a hierarquia). */
  listFiles(workspaceId: string): Promise<FileEntryEntity[]>;
  readFile(workspaceId: string, path: string): Promise<FileContentEntity>;
  /**
   * Escrita com concorrência por hash: se o hash atual do arquivo diverge
   * de baseHash, outro ator escreveu primeiro — ConflictError (409).
   * baseHash vazio significa criação de arquivo novo.
   */
  writeFile(input: {
    workspaceId: string;
    path: string;
    content: string;
    baseHash: string;
  }): Promise<FileContentEntity>;
  /** Encerra o isolamento (chamado pela Fase 4 nas rotas de ciclo de vida). */
  dispose(workspaceId: string): Promise<void>;
}
