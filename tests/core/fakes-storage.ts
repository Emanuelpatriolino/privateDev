import type { AuditEventEntity, RecordAuditRequest } from "@/server/core/audit/entity";
import type { AuditRepository } from "@/server/core/audit/ports";
import type { ProjectEntity } from "@/server/core/projects/entity";
import type { ProjectRepository } from "@/server/core/projects/ports";
import type { AuditEventDto } from "@/shared/contracts/audit";

/**
 * Portas falsas de persistência (projetos e auditoria) — separadas do
 * fakes.ts para respeitar o limite de 300 linhas por arquivo.
 */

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
