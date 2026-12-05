import { can, type PermissionKey } from "@/shared/permissions/matrix";
import type { Role } from "@/shared/types/core";
import { PermissionDeniedError } from "@/server/core/errors";

/**
 * Concessão de acesso para agentes (plano, seção 6.1): a permissão efetiva
 * da IA = papel de quem delegou ∩ escopos da concessão ∩ política. Na
 * Fase 1 a estrutura nasce pronta; links de acesso e MCP entram na Fase 5.
 */
export interface AccessGrant {
  /** Escopos explícitos da concessão (ex.: "fs:read", "git:commit"). */
  scopes: readonly string[];
  /** Papel de quem delegou — teto de privilégio do agente. */
  delegatorRole: Role;
  revoked: boolean;
  expiresAt: Date;
}

const SCOPE_BY_PERMISSION: Record<PermissionKey, string> = {
  "project.read": "project:read",
  "workspace.create": "fs:write",
  "files.write": "fs:write",
  "terminal.use": "run:sandbox",
  "git.commit": "git:commit",
  "git.push": "git:push",
  "link.create": "links:manage",
  "review.approve": "reviews:approve",
  "git.merge": "git:merge",
  "team.manage": "team:manage",
  "settings.manage": "settings:manage",
  "project.delete": "project:delete",
};

export function scopeForPermission(permission: PermissionKey): string {
  return SCOPE_BY_PERMISSION[permission];
}

/** Concessão válida = ativa, dentro da validade e com o escopo exigido. */
export function grantAllows(grant: AccessGrant, permission: PermissionKey, now: Date): boolean {
  if (grant.revoked) return false;
  if (grant.expiresAt.getTime() <= now.getTime()) return false;
  return grant.scopes.includes(scopeForPermission(permission));
}

/**
 * Autorização de um ator para uma permissão:
 * - humano: matriz de papéis (src/shared/permissions);
 * - agente: papel do delegador ∩ concessão válida com o escopo exigido;
 * - sistema: só com permissão explícita "project.read" (jobs da Fase 1).
 */
export function authorize(input: {
  kind: "human" | "ai" | "system";
  role: Role;
  grant?: AccessGrant | undefined;
  permission: PermissionKey;
  now: Date;
}): void {
  const { kind, role, permission, now } = input;
  if (kind === "human") {
    if (!can(role, permission)) {
      throw new PermissionDeniedError(
        `Papel ${role} não tem permissão ${permission}.`,
      );
    }
    return;
  }
  if (kind === "ai") {
    const grant = input.grant;
    if (!grant) {
      throw new PermissionDeniedError("Agente sem concessão de acesso.");
    }
    if (!can(role, permission) || !grantAllows(grant, permission, now)) {
      throw new PermissionDeniedError(
        `Concessão não cobre a permissão ${permission}.`,
      );
    }
    return;
  }
  throw new PermissionDeniedError(
    "Ator do sistema não executa operações de gestão.",
  );
}
