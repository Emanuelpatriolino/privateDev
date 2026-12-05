import { describe, expect, it } from "vitest";

import { ConflictError, PendingApprovalError, PermissionDeniedError } from "@/server/core/errors";
import {
  createOrganization,
  createProject,
  getProject,
  listProjects,
} from "@/server/core";
import { fakeContext, fakeInfra } from "./fakes";

describe("createProject", () => {
  it("cria projeto na organização e audita com projectId", async () => {
    const infra = fakeInfra();
    const ctx = fakeContext({ role: "admin" }, infra);
    const org = await createOrganization(ctx, { name: "DevColetiva", slug: "dev" });

    const project = await createProject(ctx, {
      orgId: org.id,
      name: "YouLinkUp",
      slug: "youlinkup",
      description: "Plataforma de links personalizados.",
    });

    expect(project.defaultBranch).toBe("main");
    const event = ctx.audit.events.at(-1);
    expect(event?.action).toBe("project.created");
    expect(event?.projectId).toBe(project.id);
  });

  it("rejeita slug repetido dentro da mesma organização", async () => {
    const infra = fakeInfra();
    const ownerCtx = fakeContext({ role: "owner" }, infra);
    const devCtx = fakeContext({ role: "developer", userId: "user-2" }, infra);
    const org = await createOrganization(ownerCtx, { name: "DevColetiva", slug: "dev" });
    const input = { orgId: org.id, name: "YouLinkUp", slug: "youlinkup" };
    await createProject(devCtx, input);
    await expect(createProject(devCtx, input)).rejects.toBeInstanceOf(ConflictError);
  });

  it("viewer não cria projeto (matriz de permissões)", async () => {
    const infra = fakeInfra();
    const ownerCtx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ownerCtx, { name: "DevColetiva", slug: "dev" });
    const viewerCtx = fakeContext({ role: "viewer", userId: "user-9" }, infra);

    await expect(
      createProject(viewerCtx, { orgId: org.id, name: "Xis", slug: "x" }),
    ).rejects.toBeInstanceOf(PermissionDeniedError);
  });

  it("IA pede aprovação: PendingApprovalError (política 'ask')", async () => {
    const infra = fakeInfra();
    const ownerCtx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ownerCtx, { name: "DevColetiva", slug: "dev" });
    const aiCtx = fakeContext({ role: "developer", kind: "ai" }, infra);

    await expect(
      createProject(aiCtx, { orgId: org.id, name: "Xis", slug: "x" }),
    ).rejects.toBeInstanceOf(PendingApprovalError);
  });
});

describe("listProjects e getProject", () => {
  it("lista isolado por organização", async () => {
    const infraA = fakeInfra();
    const ctxA = fakeContext({ role: "owner" }, infraA);
    const orgA = await createOrganization(ctxA, { name: "Alfa", slug: "alfa" });
    await createProject(ctxA, { orgId: orgA.id, name: "P1", slug: "p1" });

    const infraB = fakeInfra();
    const ctxB = fakeContext({ role: "owner" }, infraB);
    const orgB = await createOrganization(ctxB, { name: "Bravo", slug: "bravo" });
    await createProject(ctxB, { orgId: orgB.id, name: "P2", slug: "p2" });

    const listA = await listProjects(ctxA, { orgId: orgA.id });
    expect(listA).toHaveLength(1);
    expect(listA[0]?.slug).toBe("p1");
  });

  it("getProject devolve DTO serializável", async () => {
    const infra = fakeInfra();
    const ctx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ctx, { name: "DevColetiva", slug: "dev" });
    const created = await createProject(ctx, {
      orgId: org.id,
      name: "YouLinkUp",
      slug: "youlinkup",
    });

    const project = await getProject(ctx, { projectId: created.id });
    expect(project.id).toBe(created.id);
    expect(typeof project.createdAt).toBe("string");
  });
});
