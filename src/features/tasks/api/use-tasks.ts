"use client";

import { useQuery } from "@tanstack/react-query";

import { TASKS } from "@/mocks/tasks";
import type { Task } from "@/shared/types/domain";

export function useTasks(projectId: string) {
  return useQuery({
    queryKey: ["tasks", projectId],
    queryFn: async (): Promise<Task[]> =>
      TASKS.filter((task) => task.projectId === projectId),
  });
}
