import { createHash } from "node:crypto";

import type { AuditEventEntity, RecordAuditRequest } from "@/server/core/audit/entity";
import type { AuditRepository } from "@/server/core/audit/ports";
import { ConflictError, NotFoundError } from "@/server/core/errors";
import type { ProjectEntity } from "@/server/core/projects/entity";
import type { ProjectRepository } from "@/server/core/projects/ports";
import type { WorkspaceEntity } from "@/server/core/workspaces/entity";
import type {
  WorkspaceRepository,
  WorkspaceRuntime,
} from "@/server/core/workspaces/ports";
import type { AuditEventDto } from "@/shared/contracts/audit";
import type { ExecPort, ExecResultEntity } from "@/server/core/exec/ports";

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


function hashOf(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

export class FakeWorkspaces implements WorkspaceRepository {
  private rows: WorkspaceEntity[] = [];
  private seq = 0;

  async create(input: {
    projectId: string;
    ownerId: string;
    ownerName: string;
    branch: string;
    containerRef: string | null;
  }) {
    this.seq += 1;
    const row: WorkspaceEntity = {
      id: `ws-${this.seq}`,
      projectId: input.projectId,
      ownerId: input.ownerId,
      ownerName: input.ownerName,
      branch: input.branch,
      status: "creating",
      containerRef: input.containerRef,
      createdAt: new Date("2026-12-01T12:00:00Z"),
    };
    this.rows.push(row);
    return row;
  }

  async attachRef(workspaceId: string, containerRef: string) {
    const row = this.rows.find((item) => item.id === workspaceId);
    if (!row) throw new Error("workspace não encontrado no fake");
    row.containerRef = containerRef;
    row.status = "ready";
    return row;
  }

  async findById(workspaceId: string) {
    return this.rows.find((row) => row.id === workspaceId) ?? null;
  }

  async listByProject(projectId: string) {
    return this.rows.filter((row) => row.projectId === projectId);
  }
}

/** Runtime falso: arquivos em memória com a mesma regra de hash do real. */
export class FakeRuntime implements WorkspaceRuntime {
  readonly files = new Map<string, Map<string, string>>();

  private dir(workspaceId: string) {
    let map = this.files.get(workspaceId);
    if (!map) {
      map = new Map<string, string>();
      this.files.set(workspaceId, map);
    }
    return map;
  }

  async provision(workspaceId: string) {
    this.dir(workspaceId);
    return `fake:${workspaceId}`;
  }

  async listFiles(workspaceId: string) {
    return [...this.dir(workspaceId).entries()]
      .map(([path, content]) => ({
        path,
        hash: hashOf(content),
        size: content.length,
      }))
      .sort((a, b) => a.path.localeCompare(b.path));
  }

  async readFile(workspaceId: string, path: string) {
    const content = this.dir(workspaceId).get(path);
    if (content === undefined) {
      throw new NotFoundError("Arquivo não encontrado.");
    }
    return { path, hash: hashOf(content), size: content.length, content };
  }

  async writeFile(input: {
    workspaceId: string;
    path: string;
    content: string;
    baseHash: string;
  }) {
    const dir = this.dir(input.workspaceId);
    const current = dir.get(input.path) ?? null;
    if (current === null && input.baseHash !== "") {
      throw new ConflictError("O arquivo não existe mais.");
    }
    if (current !== null && hashOf(current) !== input.baseHash) {
      throw new ConflictError("O arquivo mudou desde a última leitura.");
    }
    dir.set(input.path, input.content);
    return {
      path: input.path,
      hash: hashOf(input.content),
      size: input.content.length,
      content: input.content,
    };
  }

  async dispose(workspaceId: string) {
    this.files.delete(workspaceId);
  }
}

/** Execução falsa: grava os comandos e devolve saída determinística. */
export class FakeExec implements ExecPort {
  readonly ran: { workspaceId: string; command: string; cwd?: string | undefined }[] = [];

  async run(input: {
    workspaceId: string;
    command: string;
    cwd?: string | undefined;
  }): Promise<ExecResultEntity> {
    this.ran.push(input);
    return {
      exitCode: 0,
      stdout: `ok: ${input.command}`,
      stderr: "",
      durationMs: 12,
    };
  }
}
