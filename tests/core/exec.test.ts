import { describe, expect, it } from "vitest";

import {
  NotFoundError,
  PendingApprovalError,
  PermissionDeniedError,
} from "@/server/core/errors";
import {
  createOrganization,
  createProject,
  createWorkspace,
  runCommand,
} from "@/server/core";
import { fakeContext, fakeInfra } from "./fakes";

/** Cria organização + projeto + workspace e devolve o contexto owner. */
async function seed() {
  const ctx = fakeContext();
  const org = await createOrganization(ctx, { name: "Dev", slug: "dev" });
  const project = await createProject(ctx, {
    orgId: org.id,
    name: "YouLinkUp",
    slug: "youlinkup",
    description: "",
    defaultBranch: "main",
  });
  const workspace = await createWorkspace(ctx, { projectId: project.id });
  return { ctx, project, workspace };
}

describe("execução de comandos (Fase 4, fatia 1)", () => {
  it("owner executa comando no workspace com auditoria", async () => {
    const { ctx, workspace } = await seed();

    const result = await runCommand(ctx, {
      workspaceId: workspace.id,
      command: "npm test",
    });

    expect(result.exitCode).toBe(0);
    expect(ctx.exec.ran[0]?.command).toBe("npm test");
    const last = ctx.audit.events.at(-1);
    expect(last?.action).toBe("command.run");
    expect(last?.target).toContain("npm test");
  });

  it("viewer não executa comandos (terminal.use)", async () => {
    const infra = fakeInfra();
    const ownerCtx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ownerCtx, { name: "Dev", slug: "dev" });
    const project = await createProject(ownerCtx, {
      orgId: org.id,
      name: "YouLinkUp",
      slug: "youlinkup",
      description: "",
      defaultBranch: "main",
    });
    const workspace = await createWorkspace(ownerCtx, {
      projectId: project.id,
    });

    const viewerCtx = fakeContext({ role: "viewer" }, infra);
    await expect(
      runCommand(viewerCtx, {
        workspaceId: workspace.id,
        command: "ls",
      }),
    ).rejects.toBeInstanceOf(PermissionDeniedError);
  });

  it("IA pede aprovação para executar comando (política ask)", async () => {
    const infra = fakeInfra();
    const ownerCtx = fakeContext({ role: "owner" }, infra);
    const org = await createOrganization(ownerCtx, { name: "Dev", slug: "dev" });
    const project = await createProject(ownerCtx, {
      orgId: org.id,
      name: "YouLinkUp",
      slug: "youlinkup",
      description: "",
      defaultBranch: "main",
    });
    const workspace = await createWorkspace(ownerCtx, {
      projectId: project.id,
    });

    const aiCtx = fakeContext({ kind: "ai", role: "developer" }, infra);
    await expect(
      runCommand(aiCtx, {
        workspaceId: workspace.id,
        command: "npm test",
      }),
    ).rejects.toBeInstanceOf(PendingApprovalError);
  });

  it("workspace inexistente vira 404", async () => {
    const { ctx } = await seed();
    await expect(
      runCommand(ctx, { workspaceId: "ws-fantasma", command: "ls" }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
