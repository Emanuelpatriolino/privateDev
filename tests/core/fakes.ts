import type { AuditEventEntity, RecordAuditRequest } from "@/server/core/audit/entity";
import type { AuditRepository } from "@/server/core/audit/ports";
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
import type { ProjectEntity } from "@/server/core/projects/entity";
import type { ProjectRepository } from "@/server/core/projects/ports";
import type { AuditEventDto } from "@/shared/contracts/audit";
import type { Role } from "@/shared/types/core";

/**
 * Portas falsas em memória para os testes do núcleo (seção 13.4).
 * Determinísticas: ids sequenciais e relógio controlado.
 */

export function fakeActor(role: Role, id = "user-1", name = "Emanuel Costa") {
  return {
    kind: "human" as const,
    id,
    name,
    email: `${id}@devcoletiva.dev`,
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
  private rows: InvitationEntity[] = [];

  async create(input: {
    orgId: string;
    email: string;
    role: InvitationEntity["role"];
    tokenHash: string;
    expiresAt: Date;
  }) {
    const row: InvitationEntity = {
      id: `inv-${this.rows.length + 1}`,
      orgId: input.orgId,
      email: input.email,
      role: input.role,
      expiresAt: input.expiresAt,
      createdAt: new Date("2026-12-01T12:00:00Z"),
      consumedAt: null,
    };
    this.rows.push(row);
    return row;
  }

  async findByEmailAndOrg(email: string, orgId: string) {
    return this.rows.find((row) => row.email === email && row.orgId === orgId) ?? null;
  }
}

export class FakeProjects implements ProjectRepository {
  private rows: ProjectEntity[] = [];

  async create(input: {
    orgId: string;
    name: string;
    slug: string;
    description: string;
    defaultBranch: string;
  }) {
    const row: ProjectEntity = { id: `proj-${this.rows.length + 1}`, ...input, createdAt: new Date("2026-12-01T12:00:00Z") };
    this.rows.push(row);
    return row;
  }

  async findById(projectId: string) {
    return this.rows.find((row) => row.id === projectId) ?? null;
  }

  async findByIdInOrg(orgId: string, projectId: string) {
    return (
      this.rows.find((row) => row.id === projectId && row.orgId === orgId) ?? null
    );
  }

  async findBySlugInOrg(orgId: string, slug: string) {
    return this.rows.find((row) => row.slug === slug && row.orgId === orgId) ?? null;
  }

  async listByOrg(orgId: string) {
    return this.rows.filter((row) => row.orgId === orgId);
  }
}

export class FakeAudit implements AuditRepository {
  readonly events: AuditEventEntity[] = [];

  async record(request: RecordAuditRequest) {
    const row: AuditEventEntity = {
      id: `evt-${this.events.length + 1}`,
      orgId: request.orgId,
      projectId: request.projectId ?? null,
      actor: request.actor,
      action: request.action,
      target: request.target,
      metadata: request.metadata ?? null,
      createdAt: new Date("2026-12-01T12:00:00Z"),
    };
    this.events.push(row);
    return row;
  }

  async listByOrg(orgId: string, limit: number) {
    return this.events.filter((event) => event.orgId === orgId).slice(0, limit);
  }

  toDto(event: AuditEventEntity): AuditEventDto {
    return {
      id: event.id,
      orgId: event.orgId,
      projectId: event.projectId,
      actor: event.actor,
      action: event.action,
      target: event.target,
      createdAt: event.createdAt.toISOString(),
    };
  }
}

export const fakeTokens: TokenPort = {
  generate: () => "token-em-claro",
  hash: (value: string) => `hash:${value}`,
};

export interface FakeInfra {
  organizations: FakeOrganizations;
  memberships: FakeMemberships;
  invitations: FakeInvitations;
  projects: FakeProjects;
  audit: FakeAudit;
}

/** Um único conjunto de repositórios, compartilhado entre atores do teste. */
export function fakeInfra(): FakeInfra & { tokens: TokenPort } {
  return {
    organizations: new FakeOrganizations(),
    memberships: new FakeMemberships(),
    invitations: new FakeInvitations(),
    projects: new FakeProjects(),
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
  },
  infra?: FakeInfra & { tokens: TokenPort },
): UseCaseContext & { audit: FakeAudit; memberships: FakeMemberships } {
  const bundle = infra ?? fakeInfra();
  const actor =
    overrides?.kind === "ai"
      ? fakeAiActor(overrides.role ?? "developer")
      : fakeActor(
          overrides?.role ?? "owner",
          overrides?.userId ?? "user-1",
          overrides?.userName ?? "Emanuel Costa",
        );
  return {
    actor,
    organizations: bundle.organizations,
    memberships: bundle.memberships,
    invitations: bundle.invitations,
    projects: bundle.projects,
    audit: bundle.audit,
    tokens: bundle.tokens,
    now: () => new Date("2026-12-05T12:00:00Z"),
  };
}
