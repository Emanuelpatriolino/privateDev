"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api/api-client";
import type {
  CreateOrganizationInput,
  MyOrganizationDto,
  OrganizationDto,
} from "@/shared/contracts/organization";
import type {
  CreateProjectInput,
  ProjectDto,
} from "@/shared/contracts/project";
import type { Project } from "@/shared/types/core";

/**
 * Dados reais da gestão (Fase 2): organizações do usuário e projetos por
 * organização, consumindo a API /api/v1 com o cookie do Better Auth.
 * Campos ainda de fases futuras (tarefas, agentes, sincronização) entram
 * neutros até a Fase 3+ ligar as respectivas APIs.
 */
function toProject(dto: ProjectDto): Project {
  return {
    id: dto.id,
    orgId: dto.orgId,
    name: dto.name,
    slug: dto.slug,
    description: dto.description,
    defaultBranch: dto.defaultBranch,
    remotes: [],
    syncState: "synced",
    language: "—",
    openTasks: 0,
    pendingApprovals: 0,
    activeAgents: 0,
    updatedAt: dto.createdAt,
  };
}

export function useMyOrganizations() {
  return useQuery({
    queryKey: ["me", "organizations"],
    queryFn: () => api.get<MyOrganizationDto[]>("/api/v1/me/organizations"),
  });
}

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: async (): Promise<Project[]> => {
      const organizations = await api.get<MyOrganizationDto[]>(
        "/api/v1/me/organizations",
      );
      const lists = await Promise.all(
        organizations.map((organization) =>
          api.get<ProjectDto[]>(`/api/v1/organizations/${organization.id}/projects`),
        ),
      );
      return lists.flat().map(toProject);
    },
  });
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: ["project", projectId],
    queryFn: async (): Promise<Project> => {
      const dto = await api.get<ProjectDto>(`/api/v1/projects/${projectId}`);
      return toProject(dto);
    },
  });
}

export function useCreateOrganization() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (values: CreateOrganizationInput) =>
      api.post<OrganizationDto>("/api/v1/organizations", values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["me", "organizations"] });
    },
  });
}

export interface CreateProjectValues extends Omit<CreateProjectInput, "orgId"> {
  orgId: string;
}

export function useCreateProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ orgId, ...values }: CreateProjectValues) =>
      api.post<ProjectDto>(`/api/v1/organizations/${orgId}/projects`, {
        ...values,
        orgId,
      }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}
