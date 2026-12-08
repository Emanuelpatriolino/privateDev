import type { TokenPort, UseCaseContext } from "@/server/core/context";
import type {
  InvitationEntity,
  MembershipEntity,
  OrganizationEntity,
} from "@/server/core/organizations/entity";
import type {
  InvitationRepository,
  MembershipRepository,
  OrganizationRepository,
} from "@/server/core/organizations/ports";
import type { Role } from "@/shared/types/core";

import { FakeAudit, FakeExec, FakeProjects, FakeRuntime, FakeWorkspaces } from "./fakes-storage";

/**
 * Portas falsas em memória para os testes do núcleo (seção 13.4).
 * Determinísticas: ids sequenciais e relógio controlado.
 */

export function fakeActor(
  role: Role,
  id = "user-1",
  name = "Emanuel Costa",
  email?: string,
) {
  return {
    kind: "human" as const,
    id,
    name,
    email: email ?? `${id}@devcoletiva.dev`,
    role,
  };
}

export function fakeAiActor(role: Role, id = "ai-claude", name = "Claude") {
  return {
    kind: "ai" as const,
    id,
    name,
    provider: "Anthropic",
    delegatedBy: "Ana Ribeiro",
    role,
  };
}

export class FakeOrganizations implements OrganizationRepository {
  private rows: OrganizationEntity[] = [];
  private seq = 0;

  async create(input: { name: string; slug: string }) {
    this.seq += 1;
    const row: OrganizationEntity = {
      id: `org-${this.seq}`,
      name: input.name,
      slug: input.slug,
      createdAt: new Date("2026-12-01T12:00:00Z"),
    };
    this.rows.push(row);
    return row;
  }

  async findById(id: string) {
    return this.rows.find((row) => row.id === id) ?? null;
  }

  async findBySlug(slug: string) {
    return this.rows.find((row) => row.slug === slug) ?? null;
  }
}

interface MembershipRow extends MembershipEntity {
  deleted: boolean;
}

export class FakeMemberships implements MembershipRepository {
  private rows: MembershipRow[] = [];
  private seq = 0;

  async create(input: { orgId: string; userId: string; role: MembershipEntity["role"] }) {
    this.seq += 1;
    const row: MembershipRow = {
      id: `mem-${this.seq}`,
      orgId: input.orgId,
      userId: input.userId,
      userName: input.userId === "user-1" ? "Emanuel Costa" : "Nova Pessoa",
      userEmail: `${input.userId}@devcoletiva.dev`,
      role: input.role,
      createdAt: new Date("2026-12-01T12:00:00Z"),
      deleted: false,
    };
    this.rows.push(row);
    return row;
  }

  async findById(membershipId: string) {
    return this.rows.find((row) => row.id === membershipId && !row.deleted) ?? null;
  }
  async findByOrgAndUser(orgId: string, userId: string) {
    return (
      this.rows.find((row) => row.orgId === orgId && row.userId === userId && !row.deleted) ??
      null
    );
  }

  async countByOrgAndRole(orgId: string, role: MembershipEntity["role"]) {
    return this.rows.filter((row) => row.orgId === orgId && row.role === role && !row.deleted)
      .length;
  }
  async countByOrg(orgId: string) {
    return this.rows.filter((row) => row.orgId === orgId && !row.deleted).length;
  }
  async listByUser(userId: string) {
    return this.rows.filter((row) => row.userId === userId && !row.deleted);
  }

  async updateRole(membershipId: string, role: MembershipEntity["role"]) {
    const row = await this.findById(membershipId);
    if (!row) throw new Error("membership não encontrada no fake");
    row.role = role;
    return row;
  }

  async remove(membershipId: string) {
    const row = await this.findById(membershipId);
    if (!row) throw new Error("membership não encontrada no fake");
    row.deleted = true;
  }

  async listByOrg(orgId: string) {
    return this.rows.filter((row) => row.orgId === orgId && !row.deleted);
  }
}

export class FakeInvitations implements InvitationRepository {
  private rows: (InvitationEntity & { tokenHash: string })[] = [];

  async create(input: {
    orgId: string;
    email: string;
    role: InvitationEntity["role"];
    tokenHash: string;
    expiresAt: Date;
  }) {
    const row = {
      id: `inv-${this.rows.length + 1}`,
      orgId: input.orgId,
      email: input.email,
      role: input.role,
      expiresAt: input.expiresAt,
      createdAt: new Date("2026-12-01T12:00:00Z"),
      consumedAt: null,
      tokenHash: input.tokenHash,
    };
    this.rows.push(row);
    return row;
  }

  async findByEmailAndOrg(email: string, orgId: string) {
    return this.rows.find((row) => row.email === email && row.orgId === orgId) ?? null;
  }
  async findByTokenHash(tokenHash: string) {
    return this.rows.find((row) => row.tokenHash === tokenHash) ?? null;
  }
  async markConsumed(invitationId: string, consumedAt: Date) {
    const row = this.rows.find((item) => item.id === invitationId);
    if (row) row.consumedAt = consumedAt;
  }
  async listPendingByOrg(orgId: string) {
    return this.rows
      .filter((row) => row.orgId === orgId && row.consumedAt === null)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  async findById(invitationId: string) {
    return this.rows.find((row) => row.id === invitationId) ?? null;
  }
  async revoke(invitationId: string) {
    this.rows = this.rows.filter((row) => row.id !== invitationId);
  }
}

export const fakeTokens: TokenPort = {
  generate: () => `pdl_${"a".repeat(64)}`,
  hash: (value: string) => `hash:${value}`,
};

export interface FakeInfra {
  organizations: FakeOrganizations;
  memberships: FakeMemberships;
  invitations: FakeInvitations;
  projects: FakeProjects;
  workspaces: FakeWorkspaces;
  runtime: FakeRuntime;
  exec: FakeExec;
  audit: FakeAudit;
}

/** Um único conjunto de repositórios, compartilhado entre atores do teste. */
export function fakeInfra(): FakeInfra & { tokens: TokenPort } {
  return {
    organizations: new FakeOrganizations(),
    memberships: new FakeMemberships(),
    invitations: new FakeInvitations(),
    projects: new FakeProjects(),
    workspaces: new FakeWorkspaces(),
    runtime: new FakeRuntime(),
    exec: new FakeExec(),
    audit: new FakeAudit(),
    tokens: fakeTokens,
  };
}

export function fakeContext(
  overrides?: {
    role?: Role;
    kind?: "human" | "ai";
    userId?: string;
    userName?: string;
    userEmail?: string;
    now?: Date;
  },
  infra?: FakeInfra & { tokens: TokenPort },
): UseCaseContext & {
  audit: FakeAudit;
  memberships: FakeMemberships;
  runtime: FakeRuntime;
  workspaces: FakeWorkspaces;
  exec: FakeExec;
} {
  const bundle = infra ?? fakeInfra();
  const actor =
    overrides?.kind === "ai"
      ? fakeAiActor(overrides.role ?? "developer")
      : fakeActor(
          overrides?.role ?? "owner",
          overrides?.userId ?? "user-1",
          overrides?.userName ?? "Emanuel Costa",
          overrides?.userEmail,
        );
  return {
    actor,
    organizations: bundle.organizations,
    memberships: bundle.memberships,
    invitations: bundle.invitations,
    projects: bundle.projects,
    workspaces: bundle.workspaces,
    runtime: bundle.runtime,
    exec: bundle.exec,
    audit: bundle.audit,
    tokens: bundle.tokens,
    now: () => overrides?.now ?? new Date("2026-12-05T12:00:00Z"),
  };
}
