"use client";

import { useQuery } from "@tanstack/react-query";

import { BRANCHES, COMMITS } from "@/mocks/git";
import type { BranchInfo, Commit } from "@/shared/types/domain";

export function useCommits() {
  return useQuery({
    queryKey: ["commits"],
    queryFn: async (): Promise<Commit[]> => COMMITS,
  });
}

export function useBranches() {
  return useQuery({
    queryKey: ["branches"],
    queryFn: async (): Promise<BranchInfo[]> => BRANCHES,
  });
}
