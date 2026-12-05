/** Tipos de domínio compartilhados entre features (seção 9 do plano). */

export type Role = "owner" | "admin" | "developer" | "reviewer" | "viewer";

export type ActorKind = "human" | "ai" | "system";

export interface Actor {
  id: string;
  kind: ActorKind;
  name: string;
  /** Provedor de IA quando kind === "ai" (ex.: "ChatGPT", "Claude"). */
  provider?: string | undefined;
  /** Quem delegou a IA (ex.: "Emanuel"). */
  delegatedBy?: string | undefined;
}

export type SyncState = "synced" | "ahead" | "behind" | "divergent" | "conflict";

export interface Member {
  id: string;
  actor: Actor;
  email: string;
  role: Role;
  joinedAt: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: string;
  memberCount: number;
}

export interface ProjectRemote {
  provider: "github";
  url: string;
  installationId: string;
}

export interface Project {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  description: string;
  defaultBranch: string;
  remotes: ProjectRemote[];
  syncState: SyncState;
  language: string;
  openTasks: number;
  pendingApprovals: number;
  activeAgents: number;
  updatedAt: string;
}

export type WorkspaceType = "personal" | "agent";

export type WorkspaceState = "provisioning" | "running" | "idle" | "archived";

export interface Workspace {
  id: string;
  projectId: string;
  owner: Actor;
  type: WorkspaceType;
  branch: string;
  state: WorkspaceState;
  syncState: SyncState;
  unsavedFiles: number;
  container: string;
  createdAt: string;
}

export interface FileNode {
  /** Caminho completo relativo à raiz, ex.: "src/app/page.tsx". */
  path: string;
  name: string;
  type: "file" | "dir";
  children?: FileNode[] | undefined;
  size?: number | undefined;
}

export interface OpenTab {
  path: string;
  name: string;
  baseHash: string;
}
