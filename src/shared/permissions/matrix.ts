import type { Role } from "@/shared/types/core";

export type PermissionKey =
  | "project.read"
  | "workspace.create"
  | "files.write"
  | "terminal.use"
  | "git.commit"
  | "git.push"
  | "link.create"
  | "review.approve"
  | "git.merge"
  | "team.manage"
  | "settings.manage"
  | "project.delete";

/** Matriz de papéis e permissões (seção 6.2 do plano). */
export const PERMISSION_MATRIX: Record<Role, readonly PermissionKey[]> = {
  owner: [
    "project.read",
    "workspace.create",
    "files.write",
    "terminal.use",
    "git.commit",
    "git.push",
    "link.create",
    "review.approve",
    "git.merge",
    "team.manage",
    "settings.manage",
    "project.delete",
  ],
  admin: [
    "project.read",
    "workspace.create",
    "files.write",
    "terminal.use",
    "git.commit",
    "git.push",
    "link.create",
    "review.approve",
    "git.merge",
    "team.manage",
    "settings.manage",
  ],
  developer: [
    "project.read",
    "workspace.create",
    "files.write",
    "terminal.use",
    "git.commit",
    "git.push",
    "link.create",
    "review.approve",
  ],
  reviewer: ["project.read", "review.approve"],
  viewer: ["project.read"],
};

export function can(role: Role, permission: PermissionKey): boolean {
  return PERMISSION_MATRIX[role].includes(permission);
}

export const ROLE_LABELS: Record<Role, string> = {
  owner: "Owner",
  admin: "Admin",
  developer: "Developer",
  reviewer: "Reviewer",
  viewer: "Viewer",
};

/** Permissão exigida por operações sensíveis da UI. */
export const OPERATION_PERMISSION: Record<
  "save" | "commit" | "push" | "merge" | "manage",
  PermissionKey
> = {
  save: "files.write",
  commit: "git.commit",
  push: "git.push",
  merge: "git.merge",
  manage: "settings.manage",
};
