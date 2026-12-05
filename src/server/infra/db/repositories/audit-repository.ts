import "server-only";

import type { AuditEvent, Prisma } from "@/generated/prisma/client";
import type { PrismaClient } from "@/generated/prisma/client";
import type {
  AuditEventEntity,
  RecordAuditRequest,
} from "@/server/core/audit/entity";
import type { AuditRepository } from "@/server/core/audit/ports";
import type { AuditEventDto } from "@/shared/contracts/audit";

type Db = PrismaClient;

type ActorKind = "human" | "ai" | "system";

function toActorKind(value: string): ActorKind {
  if (value === "human" || value === "ai" || value === "system") {
    return value;
  }
  throw new Error(`actorKind inválido na auditoria: ${value}`);
}

function toEntity(row: AuditEvent): AuditEventEntity {
  return {
    id: row.id,
    orgId: row.orgId,
    projectId: row.projectId,
    actor: {
      kind: toActorKind(row.actorKind),
      id: row.actorId,
      name: row.actorName,
      ...(row.provider ? { provider: row.provider } : {}),
      ...(row.delegatedBy ? { delegatedBy: row.delegatedBy } : {}),
    },
    action: row.action,
    target: row.target,
    metadata: (row.metadata as Record<string, unknown> | null) ?? null,
    createdAt: row.createdAt,
  };
}

function toDto(event: AuditEventEntity): AuditEventDto {
  return {
    id: event.id,
    orgId: event.orgId,
    projectId: event.projectId,
    actor: {
      kind: event.actor.kind,
      id: event.actor.id,
      name: event.actor.name,
      ...(event.actor.provider ? { provider: event.actor.provider } : {}),
      ...(event.actor.delegatedBy ? { delegatedBy: event.actor.delegatedBy } : {}),
    },
    action: event.action,
    target: event.target,
    createdAt: event.createdAt.toISOString(),
  };
}

/** Auditoria somente inclusão: sem update nem delete no repositório. */
export function createAuditRepository(db: Db): AuditRepository {
  return {
    async record(request: RecordAuditRequest) {
      const row = await db.auditEvent.create({
        data: {
          orgId: request.orgId,
          ...(request.projectId ? { projectId: request.projectId } : {}),
          actorKind: request.actor.kind,
          actorId: request.actor.id,
          actorName: request.actor.name,
          ...(request.actor.provider ? { provider: request.actor.provider } : {}),
          ...(request.actor.delegatedBy ? { delegatedBy: request.actor.delegatedBy } : {}),
          action: request.action,
          target: request.target,
          // O corpo HTTP já passou por Zod: JSON seguro por construção.
          ...(request.metadata
            ? { metadata: request.metadata as Prisma.InputJsonObject }
            : {}),
        },
      });
      return toEntity(row);
    },
    async listByOrg(orgId, limit) {
      const rows = await db.auditEvent.findMany({
        where: { orgId },
        orderBy: { createdAt: "desc" },
        take: limit,
      });
      return rows.map(toEntity);
    },
    toDto,
  };
}
