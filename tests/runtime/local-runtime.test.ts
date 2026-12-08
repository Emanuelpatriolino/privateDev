import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { createLocalRuntime } from "@/server/infra/runtime/local-runtime";

const root = await mkdtemp(join(tmpdir(), "pdl-workspaces-"));
const runtime = createLocalRuntime(root);

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

describe("runtime local de workspace (fs real)", () => {
  it("provisiona, escreve, lista e lê arquivos", async () => {
    const ref = await runtime.provision("ws-teste");
    expect(ref).toBe("local:ws-teste");

    const saved = await runtime.writeFile({
      workspaceId: "ws-teste",
      path: "src/lib/util.ts",
      content: "export const um = 1;\n",
      baseHash: "",
    });
    expect(saved.size).toBeGreaterThan(0);

    const files = await runtime.listFiles("ws-teste");
    expect(files.map((file) => file.path)).toEqual(["src/lib/util.ts"]);

    const read = await runtime.readFile("ws-teste", "src/lib/util.ts");
    expect(read.content).toBe("export const um = 1;\n");
    expect(read.hash).toBe(saved.hash);
  });

  it("recusa escrever com hash desatualizado (409)", async () => {
    await runtime.provision("ws-conflito");
    const first = await runtime.writeFile({
      workspaceId: "ws-conflito",
      path: "a.txt",
      content: "primeira versão",
      baseHash: "",
    });

    await expect(
      runtime.writeFile({
        workspaceId: "ws-conflito",
        path: "a.txt",
        content: "segunda versão concorrente",
        baseHash: first.hash,
      }),
    ).resolves.toBeDefined();

    await expect(
      runtime.writeFile({
        workspaceId: "ws-conflito",
        path: "a.txt",
        content: "terceira versão atrasada",
        baseHash: first.hash,
      }),
    ).rejects.toMatchObject({ name: "ConflictError" });
  });

  it("bloqueia fuga de diretório e arquivo inexistente", async () => {
    await runtime.provision("ws-seguro");

    await expect(
      runtime.readFile("ws-seguro", "../fora.txt"),
    ).rejects.toMatchObject({ name: "InvalidInputError" });

    await expect(
      runtime.readFile("ws-seguro", "nao-existe.txt"),
    ).rejects.toMatchObject({ name: "NotFoundError" });
  });

  it("dispose remove o diretório do workspace", async () => {
    await runtime.provision("ws-efemero");
    await runtime.writeFile({
      workspaceId: "ws-efemero",
      path: "x.txt",
      content: "x",
      baseHash: "",
    });

    await runtime.dispose("ws-efemero");
    await expect(
      runtime.readFile("ws-efemero", "x.txt"),
    ).rejects.toMatchObject({ name: "NotFoundError" });
  });
});
