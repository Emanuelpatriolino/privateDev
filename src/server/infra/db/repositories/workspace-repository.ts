import "server-only";

import type { PrismaClient, Workspace } from "@/generated/prisma/client";
import type { WorkspaceEntity, WorkspaceStatus } from "@/server/core/workspaces/entity";
import type { WorkspaceRepository } from "@/server/core/workspaces/ports";

type Db = PrismaClient;

type WorkspaceRow = Workspace & { owner: { name: string } };

function toWorkspaceEntity(row: WorkspaceRow): WorkspaceEntity {
  return {
    id: row.id,
    projectId: row.projectId,
    ownerId: row.ownerId,
    ownerName: row.owner.name,
    branch: row.branch,
    status: row.status as WorkspaceStatus,
    containerRef: row.containerRef,
    createdAt: row.createdAt,
  };
}

const OWNER_INCLUDE = { owner: { select: { name: true } } } as const;

export function createWorkspaceRepository(db: Db): WorkspaceRepository {
  return {
    async create({ projectId, ownerId, branch, containerRef }) {
      const row = await db.workspace.create({
        data: { projectId, ownerId, branch, containerRef },
        include: OWNER_INCLUDE,
      });
      return toWorkspaceEntity(row);
    },
    async attachRef(workspaceId, containerRef) {
      const row = await db.workspace.update({
        where: { id: workspaceId },
        data: { containerRef, status: "ready" },
        include: OWNER_INCLUDE,
      });
      return toWorkspaceEntity(row);
    },
    async findById(workspaceId) {
      const row = await db.workspace.findUnique({
        where: { id: workspaceId },
        include: OWNER_INCLUDE,
      });
      return row ? toWorkspaceEntity(row) : null;
    },
    async listByProject(projectId) {
      const rows = await db.workspace.findMany({
        where: { projectId },
        orderBy: { createdAt: "desc" },
        include: OWNER_INCLUDE,
      });
      return rows.map(toWorkspaceEntity);
    },
  };
}
