import type { Context } from "hono";

import { getAuth } from "@/server/adapters/auth/better-auth";
import { jsonError } from "@/server/adapters/http/errors";
import type { UseCaseContext } from "@/server/core/context";
import { NotFoundError, PermissionDeniedError } from "@/server/core/errors";
import type { Infrastructure } from "@/server/infra/db";
import type { Role } from "@/shared/types/core";

/**
 * Identificação do ator na borda HTTP (pipeline da seção 5.4). A sessão
 * vem do Better Auth (cookie httpOnly); o papel é resolvido por escopo —
 * global (fundar organização própria) ou por orgId (membership).
 */

interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthResult {
  user: AuthUser;
}

export function authConfiguredOr503(): Response | null {
  try {
    getAuth();
    return null;
  } catch {
    return jsonError(
      503,
      { error: "Autenticação não configurada: defina DATABASE_URL e BETTER_AUTH_SECRET." },
    );
  }
}

/** Resolve a sessão; 401 quando não há sessão válida. */
export async function requireSessionUser(c: Context): Promise<AuthUser | Response> {
  const auth = getAuth();
  const result = (await auth.api.getSession({
    headers: c.req.raw.headers,
  })) as AuthResult | null;
  if (!result) {
    return jsonError(401, { error: "Sessão ausente ou expirada." });
  }
  return result.user;
}

/**
 * Papel global: qualquer humano autenticado age como fundador da própria
 * organização (vira owner dela na criação). Agentes nunca passam daqui.
 */
export function globalActor(user: AuthUser) {
  return {
    kind: "human" as const,
    id: user.id,
    name: user.name,
    email: user.email,
    role: "owner" as Role,
  };
}

/** Papel por escopo: exige membership na organização (isolamento, seção 9). */
export async function requireMembershipRole(
  infra: Infrastructure,
  orgId: string,
  userId: string,
): Promise<Role> {
  const membership = await infra.memberships.findByOrgAndUser(orgId, userId);
  if (!membership) {
    throw new PermissionDeniedError(
      "Você não é membro desta organização.",
    );
  }
  return membership.role;
}

/** Papel por projeto: resolve a organização dona e exige membership nela. */
export async function requireProjectRole(
  infra: Infrastructure,
  projectId: string,
  userId: string,
): Promise<{ orgId: string; role: Role }> {
  const project = await infra.projects.findById(projectId);
  if (!project) {
    throw new NotFoundError("Projeto não encontrado.");
  }
  const role = await requireMembershipRole(infra, project.orgId, userId);
  return { orgId: project.orgId, role };
}

/** Monta o UseCaseContext com as portas de infra e o relógio real. */
export function buildContext(
  infra: Infrastructure,
  actor: UseCaseContext["actor"],
): UseCaseContext {
  return {
    actor,
    organizations: infra.organizations,
    memberships: infra.memberships,
    invitations: infra.invitations,
    projects: infra.projects,
    workspaces: infra.workspaces,
    runtime: infra.runtime,
    exec: infra.exec,
    audit: infra.audit,
    tokens: infra.tokens,
    now: () => new Date(),
  };
}
