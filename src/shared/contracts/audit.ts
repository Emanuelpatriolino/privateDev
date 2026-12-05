import { z } from "zod";

/**
 * Contratos de auditoria da Fase 1. Auditoria é somente inclusão
 * (seção 9 do plano): cada evento registra o ator completo — inclusive
 * IAs delegadas — quando, o quê e o alvo.
 */

export const auditActorSchema = z.object({
  kind: z.enum(["human", "ai", "system"]),
  id: z.string().min(1),
  name: z.string().min(1),
  provider: z.string().min(1).optional(),
  delegatedBy: z.string().min(1).optional(),
});

export const auditEventDtoSchema = z.object({
  id: z.string().min(1),
  orgId: z.string().min(1),
  projectId: z.string().min(1).nullable(),
  actor: auditActorSchema,
  action: z.string().min(1),
  target: z.string(),
  createdAt: z.string(),
});

export const recordAuditInputSchema = z.object({
  orgId: z.string().min(1),
  projectId: z.string().min(1).optional(),
  action: z.string().min(1).max(80),
  target: z.string().max(200),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const listAuditInputSchema = z.object({
  orgId: z.string().min(1),
  projectId: z.string().min(1).optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

export type AuditActor = z.infer<typeof auditActorSchema>;
export type AuditEventDto = z.infer<typeof auditEventDtoSchema>;
export type RecordAuditInput = z.infer<typeof recordAuditInputSchema>;
export type ListAuditInput = z.infer<typeof listAuditInputSchema>;

/** Ações da Fase 1 (núcleo e contratos). Fases seguintes ampliam a lista. */
export const PHASE1_AUDIT_ACTIONS = [
  "organization.created",
  "member.invited",
  "member.role_changed",
  "member.removed",
  "project.created",
] as const;

export type Phase1AuditAction = (typeof PHASE1_AUDIT_ACTIONS)[number];
