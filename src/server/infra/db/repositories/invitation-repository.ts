import "server-only";

import type { Invitation } from "@/generated/prisma/client";
import type { PrismaClient } from "@/generated/prisma/client";
import type { InvitationEntity } from "@/server/core/organizations/entity";
import type { InvitationRepository } from "@/server/core/organizations/ports";

type Db = PrismaClient;

function toInvitationEntity(row: Invitation): InvitationEntity {
  return {
    id: row.id,
    orgId: row.orgId,
    email: row.email,
    role: row.role,
    expiresAt: row.expiresAt,
    createdAt: row.createdAt,
    consumedAt: row.consumedAt,
  };
}

export function createInvitationRepository(db: Db): InvitationRepository {
  return {
    async create({ orgId, email, role, tokenHash, expiresAt }) {
      const row = await db.invitation.create({
        data: { orgId, email, role, tokenHash, expiresAt },
      });
      return toInvitationEntity(row);
    },
    async findByEmailAndOrg(email, orgId) {
      const row = await db.invitation.findFirst({
        where: { email, orgId },
        orderBy: { createdAt: "desc" },
      });
      return row ? toInvitationEntity(row) : null;
    },
    async findByTokenHash(tokenHash) {
      // tokenHash é @unique no schema — findUnique direto.
      const row = await db.invitation.findUnique({ where: { tokenHash } });
      return row ? toInvitationEntity(row) : null;
    },
    async markConsumed(invitationId, consumedAt) {
      await db.invitation.update({
        where: { id: invitationId },
        data: { consumedAt },
      });
    },
    async listPendingByOrg(orgId) {
      const rows = await db.invitation.findMany({
        where: { orgId, consumedAt: null },
        orderBy: { createdAt: "desc" },
      });
      return rows.map(toInvitationEntity);
    },
    async findById(invitationId) {
      const row = await db.invitation.findUnique({
        where: { id: invitationId },
      });
      return row ? toInvitationEntity(row) : null;
    },
    async revoke(invitationId) {
      await db.invitation.delete({ where: { id: invitationId } });
    },
  };
}
