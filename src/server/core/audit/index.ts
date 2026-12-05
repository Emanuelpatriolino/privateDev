/**
 * Fachada de auditoria. O caso de uso de registro é interno — os demais
 * casos de uso chamam ctx.audit.record diretamente; a API expõe leitura.
 */
export type {
  AuditEventEntity,
  RecordAuditRequest,
} from "@/server/core/audit/entity";
export type { AuditRepository } from "@/server/core/audit/ports";
