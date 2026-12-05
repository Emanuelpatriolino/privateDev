"use client";

import { useQuery } from "@tanstack/react-query";

import { APPROVALS } from "@/mocks/approvals";
import type { Approval } from "@/shared/types/domain";

export function useApprovals(projectId: string) {
  return useQuery({
    queryKey: ["approvals", projectId],
    queryFn: async (): Promise<Approval[]> =>
      APPROVALS.filter((approval) => approval.projectId === projectId),
  });
}
