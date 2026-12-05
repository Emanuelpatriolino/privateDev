"use client";

import { useQuery } from "@tanstack/react-query";

import { AUDIT_EVENTS } from "@/mocks/activity";
import type { AuditEvent } from "@/shared/types/domain";

export function useActivity(projectId: string) {
  return useQuery({
    queryKey: ["activity", projectId],
    queryFn: async (): Promise<AuditEvent[]> =>
      AUDIT_EVENTS.filter((event) => event.projectId === projectId),
  });
}

export function useRecentActivity(limit = 8) {
  return useQuery({
    queryKey: ["activity", "recent", limit],
    queryFn: async (): Promise<AuditEvent[]> => AUDIT_EVENTS.slice(0, limit),
  });
}
