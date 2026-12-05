"use client";

import { useQuery } from "@tanstack/react-query";

import { MEMBERS } from "@/mocks/members";
import type { Member } from "@/shared/types/core";

export function useMembers() {
  return useQuery({
    queryKey: ["members"],
    queryFn: async (): Promise<Member[]> => MEMBERS,
  });
}
