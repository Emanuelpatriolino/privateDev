import type {
  AuditEventEntity,
  RecordAuditRequest,
} from "@/server/core/audit/entity";
import type { AuditEventDto } from "@/shared/contracts/audit";

/**
 * Porta de auditoria: somente inclusão e listagem por escopo. Nenhuma
 * operação de atualização ou exclusão existe, por desenho (plano, seção 9).
 */
export interface AuditRepository {
  record(request: RecordAuditRequest): Promise<AuditEventEntity>;
  listByOrg(orgId: string, limit: number): Promise<AuditEventEntity[]>;
  toDto(event: AuditEventEntity): AuditEventDto;
}
