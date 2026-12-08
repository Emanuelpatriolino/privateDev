"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api/api-client";
import type {
  CreateWorkspaceInput,
  WorkspaceDto,
} from "@/shared/contracts/workspace";

/**
 * Workspaces reais da Fase 3: listagem e criação via API /api/v1 com o
 * cookie do Better Auth. O runtime provisiona o diretório isolado e o
 * salvar de arquivos com concorrência por hash vive na IDE.
 */
export function useWorkspaces(projectId: string) {
  return useQuery({
    queryKey: ["workspaces", projectId],
    queryFn: () =>
      api.get<WorkspaceDto[]>(`/api/v1/projects/${projectId}/workspaces`),
  });
}

export function useCreateWorkspace(projectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (values: Omit<CreateWorkspaceInput, "projectId">) =>
      api.post<WorkspaceDto>(`/api/v1/projects/${projectId}/workspaces`, {
        ...values,
        projectId,
      }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["workspaces", projectId] });
    },
  });
}
