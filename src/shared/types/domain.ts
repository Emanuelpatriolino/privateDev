import type { Actor, SyncState } from "@/shared/types/core";

/* Tarefas */
export type TaskStatus = "backlog" | "todo" | "in_progress" | "review" | "done";

export interface TaskComment {
  id: string;
  author: Actor;
  body: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  /** Responsável principal (humano) e, quando houver, a IA que executa. */
  assignee: Actor;
  aiProvider?: string;
  branch?: string;
  files?: string[];
  dueDate?: string;
  priority: "low" | "medium" | "high";
  comments: TaskComment[];
}

/* Aprovações */
export type ApprovalStatus = "pending" | "approved" | "denied" | "expired";

export interface Approval {
  id: string;
  projectId: string;
  operation: "push" | "write_owner_workspace" | "run_network_command";
  summary: string;
  requester: Actor;
  workspace: string;
  branch?: string;
  task?: string;
  status: ApprovalStatus;
  requestedAt: string;
  expiresAt: string;
  decidedBy?: Actor;
  decidedAt?: string;
}

/* Memória técnica */
export type MemoryType =
  | "decision"
  | "convention"
  | "bug"
  | "audit"
  | "test"
  | "next_step";

export interface MemoryEntry {
  id: string;
  projectId: string;
  type: MemoryType;
  title: string;
  body: string;
  author: Actor;
  tags: string[];
  createdAt: string;
}

/* Auditoria / atividade */
export type AuditAction =
  | "file.saved"
  | "file.created"
  | "file.deleted"
  | "command.run"
  | "git.commit"
  | "git.push"
  | "git.push_requested"
  | "git.merge"
  | "task.updated"
  | "link.created"
  | "link.revoked"
  | "approval.granted"
  | "approval.denied"
  | "member.invited"
  | "member.role_changed"
  | "member.removed"
  | "organization.created"
  | "project.created"
  | "invitation.revoked"
  | "memory.added"
  | "workspace.created";

export interface AuditEvent {
  id: string;
  projectId: string;
  action: AuditAction;
  actor: Actor;
  /** Rótulo completo do ator, ex.: "ChatGPT via MCP, delegado por Emanuel". */
  target: string;
  createdAt: string;
}

/* Git */
export interface Commit {
  sha: string;
  message: string;
  author: Actor;
  branch: string;
  createdAt: string;
  filesChanged: number;
}

export interface BranchInfo {
  name: string;
  owner: Actor;
  workspaceId: string;
  syncState: SyncState;
  ahead: number;
  behind: number;
  protectedBranch: boolean;
}

export interface Check {
  name: string;
  state: "success" | "running" | "failed" | "queued";
}

export interface PullRequest {
  id: string;
  projectId: string;
  number: number;
  title: string;
  branch: string;
  targetBranch: string;
  author: Actor;
  state: "open" | "merged" | "closed";
  checks: Check[];
  comments: number;
  createdAt: string;
  ciStatus: "passed" | "running" | "failed";
  deployStatus: "deployed" | "deploying" | "failed" | "none";
}

/* Integrações de IA */
export type CapabilityStatus =
  | "untested"
  | "validated"
  | "partial"
  | "unsupported"
  | "blocked";

export type AccessMode = "visual" | "readonly" | "mcp";

export interface ProviderCapability {
  key: string;
  label: string;
  status: CapabilityStatus;
  validatedAt?: string;
}

export interface AiProvider {
  id: string;
  name: string;
  doors: Array<"visual" | "mcp" | "connector" | "local" | "copy_paste">;
  capabilities: ProviderCapability[];
  lastValidation?: string;
}

export interface AccessLink {
  id: string;
  projectId: string;
  workspaceId: string;
  mode: AccessMode;
  scopes: string[];
  expiresAt: string;
  maxUses?: number;
  uses: number;
  createdBy: Actor;
  revoked: boolean;
  createdAt: string;
}

export interface AgentSession {
  id: string;
  provider: string;
  delegatedBy: string;
  origin: "link" | "mcp" | "local";
  workspaceId: string;
  startedAt: string;
  lastActivityAt: string;
}

/* Terminal (simulação de UI nesta fase) */
export interface TerminalSession {
  id: string;
  name: string;
  startedAt: string;
}

/* Portas de edição por IA de chat (seção 7.7 do plano) */
export type ChatAiPathValidation =
  | "to_validate"
  | "hypothesis"
  | "to_test"
  | "available";

export interface ChatAiPath {
  order: number;
  door: string;
  gain: string;
  dependsOn: string;
  validation: ChatAiPathValidation;
}
