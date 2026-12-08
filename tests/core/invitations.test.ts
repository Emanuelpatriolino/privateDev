import { describe, expect, it } from "vitest";

import {
  ConflictError,
  NotFoundError,
  PermissionDeniedError,
} from "@/server/core/errors";
import {
  createOrganization,
  inviteMember,
  listInvitations,
  revokeInvitation,
} from "@/server/core";
import { fakeContext, fakeInfra } from "./fakes";

describe("convites pendentes e revogação (Fase 2)", () => {
  it("owner lista convites pendentes após convidar", async () => {
    const ctx = fakeContext();
    const org = await createOrganization(ctx, {
      name: "DevColetiva",
      slug: "devcoletiva",
    });
    await inviteMember(ctx, {
      orgId: org.id,
      email: "ana@devcoletiva.dev",
      role: "developer",
    });
    await inviteMember(ctx, {
      orgId: org.id,
      email: "bruno@devcoletiva.dev",
      role: "viewer",
    });

    const pending = await listInvitations(ctx, { orgId: org.id });
    expect(pending).toHaveLength(2);
    expect(pending[0]?.email).toBe("ana@devcoletiva.dev");
    expect(JSON.stringify(pending)).not.toContain("token");
  });

  it("revoga convite pendente, some da lista e registra na auditoria", async () => {
    const ctx = fakeContext();
    const org = await createOrganization(ctx, { name: "Dev", slug: "dev" });
    const created = await inviteMember(ctx, {
      orgId: org.id,
      email: "carla@devcoletiva.dev",
      role: "reviewer",
    });

    const result = await revokeInvitation(ctx, {
      orgId: org.id,
      invitationId: created.invitationId,
    });
    expect(result.revoked).toBe(true);

    const pending = await listInvitations(ctx, { orgId: org.id });
    expect(pending).toHaveLength(0);
    const last = ctx.audit.events.at(-1);
    expect(last?.action).toBe("invitation.revoked");
    expect(last?.target).toBe("carla@devcoletiva.dev (reviewer)");
  });

  it("não revoga convite já consumido (409)", async () => {
    const ctx = fakeContext();
    const org = await createOrganization(ctx, { name: "Dev", slug: "dev" });
    const created = await inviteMember(ctx, {
      orgId: org.id,
      email: "diogo@devcoletiva.dev",
      role: "developer",
    });
    await ctx.invitations.markConsumed(created.invitationId, ctx.now());

    await expect(
      revokeInvitation(ctx, {
        orgId: org.id,
        invitationId: created.invitationId,
      }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("revogação de convite inexistente ou de outra organização vira 404", async () => {
    const ctx = fakeContext();
    const org = await createOrganization(ctx, { name: "Dev", slug: "dev" });

    await expect(
      revokeInvitation(ctx, { orgId: org.id, invitationId: "inv-fantasma" }),
    ).rejects.toBeInstanceOf(NotFoundError);
    await expect(
      listInvitations(ctx, { orgId: "org-fantasma" }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("viewer não lista convites (exige team.manage)", async () => {
    const infra = fakeInfra();
    const ownerCtx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ownerCtx, {
      name: "Dev",
      slug: "dev",
    });

    const viewerCtx = fakeContext({ role: "viewer" }, infra);
    await expect(
      listInvitations(viewerCtx, { orgId: org.id }),
    ).rejects.toBeInstanceOf(PermissionDeniedError);
  });

  it("IA não revoga convite — linha fixa da política", async () => {
    const infra = fakeInfra();
    const ownerCtx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ownerCtx, {
      name: "Dev",
      slug: "dev",
    });
    const created = await inviteMember(ownerCtx, {
      orgId: org.id,
      email: "elisa@devcoletiva.dev",
      role: "viewer",
    });

    const aiCtx = fakeContext({ kind: "ai", role: "admin" }, infra);
    await expect(
      revokeInvitation(aiCtx, {
        orgId: org.id,
        invitationId: created.invitationId,
      }),
    ).rejects.toBeInstanceOf(PermissionDeniedError);
  });
});
