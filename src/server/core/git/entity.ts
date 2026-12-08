/**
 * Entidades de Git (Fase 4). Resultados de comandos Git no núcleo —
 * credenciais nunca aparecem aqui: quem as emite é o broker e quem as
 * consome é a porta GitPort na infra.
 */

export type GitChangeKind =
  | "added"
  | "modified"
  | "deleted"
  | "renamed"
  | "untracked"
  | "conflicted";

export interface GitChangeEntity {
  path: string;
  status: GitChangeKind;
}

export interface GitStatusEntity {
  branch: string;
  ahead: number;
  behind: number;
  changes: GitChangeEntity[];
}

export interface CommitResultEntity {
  hash: string;
  message: string;
  changedFiles: number;
}

export interface PushResultEntity {
  branch: string;
  remote: string;
  pushedCommits: number;
}

export interface SyncResultEntity {
  branch: string;
  pulledCommits: number;
}

export interface PullRequestEntity {
  number: number;
  url: string;
  state: string;
}

export type CommitStatusState = "pending" | "success" | "failure" | "unknown";

export interface CommitStatusEntity {
  state: CommitStatusState;
  description: string;
}
