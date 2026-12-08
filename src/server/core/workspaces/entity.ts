/**
 * Entidades de workspace e arquivos (Fase 3). Datas ficam como Date no
 * núcleo; adaptadores convertem para DTOs (strings ISO) na borda HTTP.
 */
export type WorkspaceStatus = "creating" | "ready" | "error" | "stopped";

export interface WorkspaceEntity {
  id: string;
  projectId: string;
  ownerId: string;
  ownerName: string;
  branch: string;
  status: WorkspaceStatus;
  containerRef: string | null;
  createdAt: Date;
}

/** Entrada de arquivo listada do runtime — hash sha256 do conteúdo. */
export interface FileEntryEntity {
  path: string;
  hash: string;
  size: number;
}

export interface FileContentEntity {
  path: string;
  hash: string;
  size: number;
  content: string;
}
