import type { Role } from "@/shared/types/core";

/**
 * Política por operação (plano, seção 6.3): cada operação tem um nível
 * para humanos e para IA — permitir, pedir aprovação ou negar. Linhas
 * marcadas como fixas (f) não podem ser afrouxadas pelo projeto.
 */
export type PolicyDecision = "allow" | "ask" | "deny";

export interface PolicyRow {
  human: PolicyDecision;
  ai: PolicyDecision;
  fixed: boolean;
}

/** Operações geridas pelo núcleo na Fase 1. */
export type OperationKey =
  | "organization.create"
  | "member.invite"
  | "member.role.change"
  | "member.remove"
  | "invitation.revoke"
  | "project.create"
  | "workspace.create"
  | "command.run"
  | "git.commit"
  | "git.push"
  | "git.sync";

/**
 * Padrões da Fase 1:
 * - IA nunca gere membros nem organizações ("fixa" no plano);
 * - criar projeto por IA pede aprovação; por humano depende do papel;
 * - o papel de quem executa continua sendo checado pela matriz de
 *   permissões (src/shared/permissions) além desta política.
 */
export const OPERATION_POLICY: Record<OperationKey, PolicyRow> = {
  "organization.create": { human: "allow", ai: "deny", fixed: true },
  "member.invite": { human: "allow", ai: "deny", fixed: true },
  "member.role.change": { human: "allow", ai: "deny", fixed: true },
  "member.remove": { human: "allow", ai: "deny", fixed: true },
  "invitation.revoke": { human: "allow", ai: "deny", fixed: true },
  "project.create": { human: "allow", ai: "ask", fixed: false },
  "workspace.create": { human: "allow", ai: "ask", fixed: false },
  // Terminal (seção 6.6): humano executa direto; IA pede aprovação até
  // haver concessão e contêiner com rede restrita (Fase 4/5).
  "command.run": { human: "allow", ai: "ask", fixed: false },
  // Git (seção 6.7): humano commita/envia direto; IA pede aprovação —
  // salvar ≠ commit ≠ push, com broker de credenciais no push (ADR-0008).
  "git.commit": { human: "allow", ai: "ask", fixed: false },
  "git.push": { human: "allow", ai: "ask", fixed: false },
  "git.sync": { human: "allow", ai: "ask", fixed: false },
};

export interface OperationActor {
  kind: "human" | "ai" | "system";
  role: Role;
}

/**
 * Decide se a operação pode seguir sem aprovação. "ask" em Phase 1 vira
 * pendência registrada na auditoria e resposta 202 (fluxo de aprovações
 * humano completo chega com a Fase 5).
 */
export function decideOperation(
  operation: OperationKey,
  actor: OperationActor,
): PolicyDecision {
  const row = OPERATION_POLICY[operation];
  return actor.kind === "human" ? row.human : row.ai;
}
