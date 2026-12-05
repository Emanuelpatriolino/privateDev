import { describe, expect, it } from "vitest";

import { grantAllows, scopeForPermission } from "@/server/core/authz/grants";
import { decideOperation, OPERATION_POLICY } from "@/server/core/authz/policy";
import { can } from "@/shared/permissions/matrix";

describe("política por operação (seção 6.3)", () => {
  it("linhas fixas de gestão: IA sempre negada", () => {
    for (const key of ["member.invite", "member.role.change", "member.remove"] as const) {
      expect(OPERATION_POLICY[key].fixed).toBe(true);
      expect(decideOperation(key, { kind: "ai", role: "owner" })).toBe("deny");
    }
  });

  it("humano permitido nas operações da Fase 1", () => {
    expect(decideOperation("member.invite", { kind: "human", role: "admin" })).toBe("allow");
    expect(decideOperation("project.create", { kind: "human", role: "developer" })).toBe("allow");
  });

  it("IA criando projeto pede aprovação", () => {
    expect(decideOperation("project.create", { kind: "ai", role: "developer" })).toBe("ask");
  });
});

describe("matriz de permissões (seção 6.2)", () => {
  it("viewer só lê; developer não gere equipe", () => {
    expect(can("viewer", "project.read")).toBe(true);
    expect(can("viewer", "workspace.create")).toBe(false);
    expect(can("developer", "team.manage")).toBe(false);
    expect(can("owner", "project.delete")).toBe(true);
    expect(can("reviewer", "review.approve")).toBe(true);
  });
});

describe("concessões de agente (estrutura da Fase 5)", () => {
  const now = new Date("2026-12-05T12:00:00Z");

  it("escopo mapeia permissão", () => {
    expect(scopeForPermission("files.write")).toBe("fs:write");
    expect(scopeForPermission("git.push")).toBe("git:push");
  });

  it("concessão válida cobre permissão dentro do prazo", () => {
    const grant = {
      scopes: ["fs:write", "git:commit"],
      delegatorRole: "developer" as const,
      revoked: false,
      expiresAt: new Date("2026-12-06T00:00:00Z"),
    };
    expect(grantAllows(grant, "files.write", now)).toBe(true);
    expect(grantAllows(grant, "git.push", now)).toBe(false);
  });

  it("concessão expirada ou revogada não cobre nada", () => {
    const expired = {
      scopes: ["fs:write"],
      delegatorRole: "developer" as const,
      revoked: false,
      expiresAt: new Date("2026-12-01T00:00:00Z"),
    };
    const revoked = { ...expired, revoked: true, expiresAt: new Date("2026-12-30T00:00:00Z") };
    expect(grantAllows(expired, "files.write", now)).toBe(false);
    expect(grantAllows(revoked, "files.write", now)).toBe(false);
  });
});
