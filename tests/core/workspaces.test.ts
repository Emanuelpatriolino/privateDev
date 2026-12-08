import { describe, expect, it } from "vitest";

import {
  ConflictError,
  NotFoundError,
  PendingApprovalError,
  PermissionDeniedError,
} from "@/server/core/errors";
import {
  createOrganization,
  createProject,
  createWorkspace,
  listFiles,
  listWorkspaces,
  readFile,
  saveFile,
} from "@/server/core";
import { fakeContext, fakeInfra } from "./fakes";

/** Cria organização + projeto e devolve o contexto owner pronto. */
async function seed() {
  const ctx = fakeContext();
  const org = await createOrganization(ctx, { name: "Dev", slug: "dev" });
  const project = await createProject(ctx, {
    orgId: org.id,
    name: "YouLinkUp",
    slug: "youlinkup",
    description: "App de eventos",
    defaultBranch: "main",
  });
  return { ctx, org, project };
}

describe("workspaces e arquivos (Fase 3)", () => {
  it("owner cria workspace provisionado com auditoria", async () => {
    const { ctx, project } = await seed();

    const workspace = await createWorkspace(ctx, { projectId: project.id });

    expect(workspace.status).toBe("ready");
    expect(workspace.containerRef).toBe("fake:ws-1");
    expect(workspace.branch).toBe("main");
    const last = ctx.audit.events.at(-1);
    expect(last?.action).toBe("workspace.created");
  });

  it("IA pede aprovação para criar workspace (política ask)", async () => {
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

    const aiCtx = fakeContext({ kind: "ai", role: "developer" }, infra);
    await expect(
      createWorkspace(aiCtx, { projectId: project.id }),
    ).rejects.toBeInstanceOf(PendingApprovalError);
  });

  it("salva arquivo novo, lista, lê e reescreve com hash atual", async () => {
    const { ctx, project } = await seed();
    const workspace = await createWorkspace(ctx, { projectId: project.id });

    const created = await saveFile(ctx, {
      workspaceId: workspace.id,
      path: "src/app/page.tsx",
      content: "export default function Page() {}\n",
      baseHash: "",
    });
    expect(created.hash).not.toBe("");

    const files = await listFiles(ctx, { workspaceId: workspace.id });
    expect(files.map((file) => file.path)).toEqual(["src/app/page.tsx"]);

    const read = await readFile(ctx, {
      workspaceId: workspace.id,
      path: "src/app/page.tsx",
    });
    expect(read.content).toContain("Page");

    const updated = await saveFile(ctx, {
      workspaceId: workspace.id,
      path: "src/app/page.tsx",
      content: "export default function Page() { return null }\n",
      baseHash: created.hash,
    });
    expect(updated.hash).not.toBe(created.hash);
    const last = ctx.audit.events.at(-1);
    expect(last?.action).toBe("file.saved");
  });

  it("recusa salvar sobre conteúdo desatualizado (concorrência por hash)", async () => {
    const { ctx, project } = await seed();
    const workspace = await createWorkspace(ctx, { projectId: project.id });

    const created = await saveFile(ctx, {
      workspaceId: workspace.id,
      path: "README.md",
      content: "v1",
      baseHash: "",
    });
    // Outro ator salva por cima antes do primeiro salvar de novo.
    await saveFile(ctx, {
      workspaceId: workspace.id,
      path: "README.md",
      content: "v2 por outro ator",
      baseHash: created.hash,
    });

    await expect(
      saveFile(ctx, {
        workspaceId: workspace.id,
        path: "README.md",
        content: "v1 do primeiro ator",
        baseHash: created.hash,
      }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("viewer não salva arquivos (files.write)", async () => {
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
      saveFile(viewerCtx, {
        workspaceId: workspace.id,
        path: "README.md",
        content: "x",
        baseHash: "",
      }),
    ).rejects.toBeInstanceOf(PermissionDeniedError);
  });

  it("workspace inexistente vira 404 nos arquivos", async () => {
    const { ctx } = await seed();
    await expect(
      listFiles(ctx, { workspaceId: "ws-fantasma" }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("lista workspaces do projeto com owner", async () => {
    const { ctx, project } = await seed();
    await createWorkspace(ctx, { projectId: project.id, branch: "feat/ia" });

    const workspaces = await listWorkspaces(ctx, { projectId: project.id });
    expect(workspaces).toHaveLength(1);
    expect(workspaces[0]?.branch).toBe("feat/ia");
    expect(workspaces[0]?.ownerName).toBe("Emanuel Costa");
  });
});
