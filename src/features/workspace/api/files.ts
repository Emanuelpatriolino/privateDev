"use client";

import { useQuery } from "@tanstack/react-query";

import { readFile } from "@/features/workspace/api/file-store";
import { FILE_TREE } from "@/mocks/files";
import type { FileNode } from "@/shared/types/core";

/**
 * Hooks client de arquivos. As funções puras do store ficam em
 * `file-store.ts` (módulo neutro), compartilhadas com Server Components.
 */
export function useFileTree() {
  return useQuery({
    queryKey: ["file-tree"],
    queryFn: async (): Promise<FileNode[]> => FILE_TREE,
  });
}

export function useFile(path: string) {
  return useQuery({
    queryKey: ["file", path],
    queryFn: async (): Promise<ReturnType<typeof readFile>> => readFile(path),
  });
}
