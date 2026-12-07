import "server-only";

import type { Organization, Project, Role as PrismaRole, User } from "@/generated/prisma/client";
import type { PrismaClient } from "@/generated/prisma/client";
import type { MembershipEntity, OrganizationEntity } from "@/server/core/organizations/entity";
import type { MembershipRepository, OrganizationRepository } from "@/server/core/organizations/ports";
import { NotFoundError } from "@/server/core/errors";
import type { ProjectEntity } from "@/server/core/projects/entity";
import type { ProjectRepository } from "@/server/core/projects/ports";

type Db = PrismaClient;

function toOrganizationEntity(row: Organization): OrganizationEntity {
  return { id: row.id, name: row.name, slug: row.slug, createdAt: row.createdAt };
}

export function createOrganizationRepository(db: Db): OrganizationRepository {
  return {
    async create({ name, slug }) {
      const row = await db.organization.create({ data: { name, slug } });
      return toOrganizationEntity(row);
    },
    async findById(id) {
      const row = await db.organization.findUnique({ where: { id } });
      return row ? toOrganizationEntity(row) : null;
    },
    async findBySlug(slug) {
      const row = await db.organization.findUnique({ where: { slug } });
      return row ? toOrganizationEntity(row) : null;
    },
  };
}

interface MembershipWithUserRow {
  id: string;
  orgId: string;
  userId: string;
  role: PrismaRole;
  createdAt: Date;
  user: Pick<User, "name" | "email">;
}

function toMembership(row: MembershipWithUserRow): MembershipEntity {
  return {
    id: row.id,
    orgId: row.orgId,
    userId: row.userId,
    userName: row.user.name,
    userEmail: row.user.email,
    role: row.role,
    createdAt: row.createdAt,
  };
}

const MEMBERSHIP_INCLUDE = { user: { select: { name: true, email: true } } } as const;

export function createMembershipRepository(db: Db): MembershipRepository {
  return {
    async create({ orgId, userId, role }) {
      // A FK (user_id) garante a existência do usuário; connect é redundante.
      const row = await db.membership.create({
        data: { orgId, userId, role },
        include: MEMBERSHIP_INCLUDE,
      });
      return toMembership(row);
    },
    async findById(membershipId) {
      const row = await db.membership.findUnique({
        where: { id: membershipId },
        include: MEMBERSHIP_INCLUDE,
      });
      return row ? toMembership(row) : null;
    },
    async findByOrgAndUser(orgId, userId) {
      const row = await db.membership.findUnique({
        where: { orgId_userId: { orgId, userId } },
        include: MEMBERSHIP_INCLUDE,
      });
      return row ? toMembership(row) : null;
    },
    async countByOrgAndRole(orgId, role) {
      return db.membership.count({ where: { orgId, role } });
    },
    async countByOrg(orgId) {
      return db.membership.count({ where: { orgId } });
    },
    async listByUser(userId) {
      const rows = await db.membership.findMany({
        where: { userId },
        include: MEMBERSHIP_INCLUDE,
        orderBy: { createdAt: "asc" },
      });
      return rows.map(toMembership);
    },
    async updateRole(membershipId, role) {
      const row = await db.membership.update({
        where: { id: membershipId },
        data: { role },
        include: MEMBERSHIP_INCLUDE,
      });
      return toMembership(row);
    },
    async remove(membershipId) {
      await db.membership.delete({ where: { id: membershipId } });
    },
    async listByOrg(orgId) {
      const rows = await db.membership.findMany({
        where: { orgId },
        include: MEMBERSHIP_INCLUDE,
        orderBy: { createdAt: "asc" },
      });
      return rows.map(toMembership);
    },
  };
}

function toProjectEntity(row: Project): ProjectEntity {
  return {
    id: row.id,
    orgId: row.orgId,
    name: row.name,
    slug: row.slug,
    description: row.description,
    defaultBranch: row.defaultBranch,
    createdAt: row.createdAt,
  };
}

export function createProjectRepository(db: Db): ProjectRepository {
  return {
    async create(input) {
      const row = await db.project.create({ data: input });
      return toProjectEntity(row);
    },
    async findById(projectId) {
      const row = await db.project.findUnique({ where: { id: projectId } });
      return row ? toProjectEntity(row) : null;
    },
    async findByIdInOrg(orgId, projectId) {
      const row = await db.project.findFirst({ where: { id: projectId, orgId } });
      return row ? toProjectEntity(row) : null;
    },
    async findBySlugInOrg(orgId, slug) {
      const row = await db.project.findUnique({
        where: { orgId_slug: { orgId, slug } },
      });
      return row ? toProjectEntity(row) : null;
    },
    async listByOrg(orgId) {
      const rows = await db.project.findMany({
        where: { orgId },
        orderBy: { createdAt: "desc" },
      });
      return rows.map(toProjectEntity);
    },
  };
}

export function assertFound<T>(value: T | null, message: string): T {
  if (!value) throw new NotFoundError(message);
  return value;
}
