import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { getPrisma } from "@/server/infra/db/client";
import { getWorkspacesRoot } from "@/server/config/env";
import { createAuditRepository } from "@/server/infra/db/repositories/audit-repository";
import { createInvitationRepository } from "@/server/infra/db/repositories/invitation-repository";
import {
  createMembershipRepository,
  createOrganizationRepository,
  createProjectRepository,
} from "@/server/infra/db/repositories/organization-repository";
import { createWorkspaceRepository } from "@/server/infra/db/repositories/workspace-repository";
import { createLocalRuntime } from "@/server/infra/runtime/local-runtime";
import { createLocalExec } from "@/server/infra/exec/local-exec";
import type { TokenPort } from "@/server/core/context";

/**
 * Monta as portas do núcleo sobre o Prisma (inversão de dependência).
 * Os adaptadores chamam createInfrastructure() e injetam em UseCaseContext.
 */
export function createInfrastructure() {
  const db = getPrisma();
  return {
    organizations: createOrganizationRepository(db),
    memberships: createMembershipRepository(db),
    invitations: createInvitationRepository(db),
    projects: createProjectRepository(db),
    workspaces: createWorkspaceRepository(db),
    runtime: createLocalRuntime(getWorkspacesRoot()),
    exec: createLocalExec(getWorkspacesRoot()),
    audit: createAuditRepository(db),
    tokens: createTokenPort(),
  };
}

export type Infrastructure = ReturnType<typeof createInfrastructure>;

/** 256 bits com prefixo; hash SHA-256 — só o hash vai para o banco. */
function createTokenPort(): TokenPort {
  return {
    generate: () => `pdl_${randomBytes(32).toString("hex")}`,
    hash: (value: string) => createHash("sha256").update(value).digest("hex"),
  };
}
