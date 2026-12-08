"use client";

import { useQuery } from "@tanstack/react-query";

import { api, ApiError } from "@/lib/api/api-client";
import { buildFileTree } from "@/features/workspace/api/file-tree";
import type { FileEntryDto, FileContentDto } from "@/shared/contracts/workspace";
import type { FileNode } from "@/shared/types/core";

/**
 * Camada real de arquivos da IDE (Fase 3, segunda fatia): leitura e
 * escrita via /api/v1 com concorrência por baseHash. As mesmas formas
 * do file-store mockado — trocar a fonte não muda o resto da IDE.
 */
export interface FileRecord {
  path: string;
  content: string;
  baseHash: string;
}

export type SaveResult =
  | { ok: true; baseHash: string }
  | { ok: false; conflict: true; currentBaseHash: string };

export function useWorkspaceFileTree(workspaceId: string | undefined) {
  return useQuery({
    queryKey: ["workspace-files", workspaceId],
    queryFn: async (): Promise<FileNode[]> => {
      const entries = await api.get<FileEntryDto[]>(
        `/api/v1/workspaces/${workspaceId as string}/files`,
      );
      return buildFileTree(entries.map((entry) => entry.path));
    },
    enabled: Boolean(workspaceId),
  });
}

export async function readWorkspaceFile(
  workspaceId: string,
  path: string,
): Promise<FileRecord> {
  const dto = await api.get<FileContentDto>(
    `/api/v1/workspaces/${workspaceId}/file?path=${encodeURIComponent(path)}`,
  );
  return { path: dto.path, content: dto.content, baseHash: dto.hash };
}

export async function saveWorkspaceFile(
  workspaceId: string,
  path: string,
  content: string,
  baseHash: string,
): Promise<SaveResult> {
  try {
    const dto = await api.put<FileContentDto>(
      `/api/v1/workspaces/${workspaceId}/file`,
      { path, content, baseHash },
    );
    return { ok: true, baseHash: dto.hash };
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      // Outro ator escreveu primeiro: relê para oferecer o conteúdo atual.
      const current = await readWorkspaceFile(workspaceId, path).catch(
        () => null,
      );
      return {
        ok: false,
        conflict: true,
        currentBaseHash: current?.baseHash ?? "",
      };
    }
    throw error;
  }
}
