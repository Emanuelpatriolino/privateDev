"use client";

import { useQuery } from "@tanstack/react-query";

import { PROJECTS } from "@/mocks/projects";
import type { Project } from "@/shared/types/core";

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: async (): Promise<Project[]> => PROJECTS,
  });
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: ["project", projectId],
    queryFn: async (): Promise<Project | undefined> =>
      PROJECTS.find((project) => project.id === projectId),
  });
}

export function useOrganizations() {
  return useQuery({
    queryKey: ["organizations"],
    queryFn: async () => {
      const { ORGANIZATIONS } = await import("@/mocks/organizations");
      return ORGANIZATIONS;
    },
  });
}
