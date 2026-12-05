import { describe, expect, it } from "vitest";

import { ConflictError, InvalidInputError } from "@/server/core/errors";
import {
  createOrganization,
  inviteMember,
  listMembers,
  removeMember,
  updateMemberRole,
} from "@/server/core";
import { fakeContext, fakeInfra } from "./fakes";

describe("createOrganization", () => {
  it("cria organização, owner e evento de auditoria", async () => {
    const ctx = fakeContext();
    const result = await createOrganization(ctx, {
      name: "DevColetiva",
      slug: "devcoletiva",
    });

    expect(result.slug).toBe("devcoletiva");
    const members = await ctx.memberships.listByOrg(result.id);
    expect(members).toHaveLength(1);
    expect(members[0]?.role).toBe("owner");
    expect(ctx.audit.events[0]?.action).toBe("organization.created");
  });

  it("rejeita slug repetido com 409", async () => {
    const ctx = fakeContext();
    await createOrganization(ctx, { name: "Alfa", slug: "dup" });
    await expect(
      createOrganization(ctx, { name: "Bravo", slug: "dup" }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("rejeita entrada inválida (Zod) com InvalidInputError", async () => {
    const ctx = fakeContext();
    await expect(
      createOrganization(ctx, { name: "x", slug: "Slug Com Espaço" }),
    ).rejects.toBeInstanceOf(InvalidInputError);
  });
});

describe("inviteMember", () => {
  it("gera convite com token em claro e hash no banco", async () => {
    const infra = fakeInfra();
    const ctx = fakeContext({ role: "admin" }, infra);
    const org = await createOrganization(ctx, { name: "Dev", slug: "dev" });

    const result = await inviteMember(ctx, {
      orgId: org.id,
      email: "ana@devcoletiva.dev",
      role: "developer",
    });

    expect(result.token).toBe("token-em-claro");
    expect(result.expiresAt).toBe("2026-12-12T12:00:00.000Z");
    const stored = await ctx.invitations.findByEmailAndOrg(
      "ana@devcoletiva.dev",
      org.id,
    );
    expect(stored).not.toBeNull();
  });

  it("bloqueia convite pendente duplicado", async () => {
    const infra = fakeInfra();
    const ctx = fakeContext({ role: "admin" }, infra);
    const org = await createOrganization(ctx, { name: "Dev", slug: "dev" });
    const input = { orgId: org.id, email: "ana@devcoletiva.dev", role: "viewer" as const };
    await inviteMember(ctx, input);
    await expect(inviteMember(ctx, input)).rejects.toBeInstanceOf(ConflictError);
  });

  it("IA é negada por política fixa (membros)", async () => {
    const ctx = fakeContext({ role: "owner", kind: "ai" });
    await expect(
      inviteMember(ctx, { orgId: "org-1", email: "a@b.co", role: "developer" }),
    ).rejects.toThrow(/fixa da política/);
  });
});

describe("updateMemberRole", () => {
  it("só Owner promove a Owner", async () => {
    const infra = fakeInfra();
    const ownerCtx = fakeContext({ role: "owner" }, infra);
    const adminCtx = fakeContext({ role: "admin", userId: "user-2" }, infra);
    const org = await createOrganization(ownerCtx, { name: "Delta", slug: "delta" });
    const member = await infra.memberships.create({
      orgId: org.id,
      userId: "user-3",
      role: "developer",
    });

    await expect(
      updateMemberRole(adminCtx, {
        orgId: org.id,
        membershipId: member.id,
        role: "owner",
      }),
    ).rejects.toThrow(/Somente Owner/);
  });

  it("impede remover o último owner via rebaixamento", async () => {
    const infra = fakeInfra();
    const ctx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ctx, { name: "Delta", slug: "delta" });
    const members = await listMembers(ctx, { orgId: org.id });

    await expect(
      updateMemberRole(ctx, {
        orgId: org.id,
        membershipId: members[0]?.id ?? "",
        role: "admin",
      }),
    ).rejects.toThrow(/pelo menos um Owner/);
  });

  it("registra a mudança na auditoria com o ator completo", async () => {
    const infra = fakeInfra();
    const ctx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ctx, { name: "Delta", slug: "delta" });
    const member = await ctx.memberships.create({
      orgId: org.id,
      userId: "user-2",
      role: "developer",
    });

    await updateMemberRole(ctx, {
      orgId: org.id,
      membershipId: member.id,
      role: "reviewer",
    });

    const event = ctx.audit.events.at(-1);
    expect(event?.action).toBe("member.role_changed");
    expect(event?.actor.kind).toBe("human");
    expect(event?.actor.name).toBe("Emanuel Costa");
  });
});

describe("removeMember", () => {
  it("não deixa a organização sem owner", async () => {
    const infra = fakeInfra();
    const ctx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ctx, { name: "Delta", slug: "delta" });
    const members = await listMembers(ctx, { orgId: org.id });

    await expect(
      removeMember(ctx, { orgId: org.id, membershipId: members[0]?.id ?? "" }),
    ).rejects.toThrow(/Transfira o papel de Owner/);
  });

  it("remove membro comum e audita", async () => {
    const infra = fakeInfra();
    const ctx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ctx, { name: "Delta", slug: "delta" });
    const member = await ctx.memberships.create({
      orgId: org.id,
      userId: "user-2",
      role: "developer",
    });

    const result = await removeMember(ctx, { orgId: org.id, membershipId: member.id });
    expect(result.removed).toBe(true);
    const remaining = await listMembers(ctx, { orgId: org.id });
    expect(remaining).toHaveLength(1);
    expect(ctx.audit.events.at(-1)?.action).toBe("member.removed");
  });
});
