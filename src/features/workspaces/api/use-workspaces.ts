"use client";

import { useQuery } from "@tanstack/react-query";

import { WORKSPACES } from "@/mocks/workspaces";
import type { Workspace } from "@/shared/types/core";

export function useWorkspaces(projectId: string) {
  return useQuery({
    queryKey: ["workspaces", projectId],
    queryFn: async (): Promise<Workspace[]> =>
      WORKSPACES.filter((workspace) => workspace.projectId === projectId),
  });
}
