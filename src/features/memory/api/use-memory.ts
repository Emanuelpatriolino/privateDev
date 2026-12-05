"use client";

import { useQuery } from "@tanstack/react-query";

import { MEMORY_ENTRIES } from "@/mocks/memory";
import type { MemoryEntry } from "@/shared/types/domain";

export function useMemory(projectId: string) {
  return useQuery({
    queryKey: ["memory", projectId],
    queryFn: async (): Promise<MemoryEntry[]> =>
      MEMORY_ENTRIES.filter((entry) => entry.projectId === projectId),
  });
}
