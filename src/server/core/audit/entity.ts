import type { AuditActor, RecordAuditInput } from "@/shared/contracts/audit";

/**
 * Entidade de auditoria (somente inclusão). O núcleo registra o ator
 * completo: humano, IA com provedor e quem delegou, ou sistema.
 */
export interface AuditEventEntity {
  id: string;
  orgId: string;
  projectId: string | null;
  actor: AuditActor;
  action: string;
  target: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
}

export type RecordAuditRequest = RecordAuditInput & {
  actor: AuditActor;
};
