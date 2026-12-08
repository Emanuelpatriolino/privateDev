"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api/api-client";
import { useProject } from "@/features/projects/api/use-projects";
import type { AuditEventDto } from "@/shared/contracts/audit";
import type { AuditAction, AuditEvent } from "@/shared/types/domain";

/**
 * Auditoria real da Fase 2: o feed do dashboard e a atividade do projeto
 * leem a API /api/v1 (registro somente inclusão). Ações que a UI ainda
 * não conhece (fases futuras) são filtradas sem quebrar o feed.
 */
const KNOWN_ACTIONS: readonly AuditAction[] = [
  "file.saved",
  "file.created",
  "file.deleted",
  "command.run",
  "git.commit",
  "git.push",
  "git.push_requested",
  "git.merge",
  "task.updated",
  "link.created",
  "link.revoked",
  "approval.granted",
  "approval.denied",
  "member.invited",
  "member.role_changed",
  "member.removed",
  "organization.created",
  "project.created",
  "invitation.revoked",
  "memory.added",
  "workspace.created",
];

const KNOWN_ACTION_SET = new Set<string>(KNOWN_ACTIONS);

function isKnownAction(action: string): action is AuditAction {
  return KNOWN_ACTION_SET.has(action);
}

function toAuditEvent(dto: AuditEventDto): AuditEvent | null {
  if (!isKnownAction(dto.action)) return null;
  return {
    id: dto.id,
    projectId: dto.projectId ?? "",
    action: dto.action,
    actor: {
      id: dto.actor.id,
      kind: dto.actor.kind,
      name: dto.actor.name,
      ...(dto.actor.provider ? { provider: dto.actor.provider } : {}),
      ...(dto.actor.delegatedBy ? { delegatedBy: dto.actor.delegatedBy } : {}),
    },
    target: dto.target,
    createdAt: dto.createdAt,
  };
}

function toEvents(dtos: AuditEventDto[]): AuditEvent[] {
  return dtos
    .map(toAuditEvent)
    .filter((event): event is AuditEvent => event !== null);
}

/** Auditoria da organização do projeto, filtrada pelo projeto. */
export function useProjectAudit(projectId: string) {
  const { data: project } = useProject(projectId);
  const orgId = project?.orgId;
  return useQuery({
    queryKey: ["audit", orgId, projectId],
    queryFn: async (): Promise<AuditEvent[]> => {
      const dtos = await api.get<AuditEventDto[]>(
        `/api/v1/organizations/${orgId as string}/audit?projectId=${encodeURIComponent(projectId)}`,
      );
      return toEvents(dtos);
    },
    enabled: Boolean(orgId),
  });
}

/** Atividade recente da organização (dashboard, Fase 2). */
export function useOrgAudit(orgId: string | undefined, limit = 8) {
  return useQuery({
    queryKey: ["audit", orgId, "recent", limit],
    queryFn: async (): Promise<AuditEvent[]> => {
      const dtos = await api.get<AuditEventDto[]>(
        `/api/v1/organizations/${orgId as string}/audit?limit=${limit}`,
      );
      return toEvents(dtos);
    },
    enabled: Boolean(orgId),
  });
}
