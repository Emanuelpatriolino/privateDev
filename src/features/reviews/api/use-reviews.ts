"use client";

import { useQuery } from "@tanstack/react-query";

import { PULL_REQUESTS } from "@/mocks/reviews";
import type { PullRequest } from "@/shared/types/domain";

export function usePullRequests(projectId: string) {
  return useQuery({
    queryKey: ["pull-requests", projectId],
    queryFn: async (): Promise<PullRequest[]> =>
      PULL_REQUESTS.filter((pr) => pr.projectId === projectId),
  });
}
