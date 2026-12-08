import type { CommitStatusEntity, GitStatusEntity } from "@/server/core/git/entity";

/**
 * Portas de Git (Fase 4, ADR-0008). `GitPort` executa operações no
 * workspace (git local hoje, docker exec no contêiner depois);
 * `GitProviderPort` fala com o provedor remoto (GitHub hoje) para PR e
 * status de CI; `CredentialBroker` emite credencial de curta duração
 * só depois que a política aprovou a operação — nunca exposta ao cliente.
 */

/** Credencial efêmera emitida pelo broker para uma única operação. */
export interface IssuedCredential {
  token: string;
  source: "github-app" | "encrypted-pat";
  expiresAt: Date;
}

export interface CredentialBroker {
  issue(input: { orgId: string; purpose: "push" | "pull" }): Promise<IssuedCredential>;
}

export interface CommitPortInput {
  message: string;
  author: { name: string; email: string };
}

export interface RemoteGitInput {
  branch: string;
  repoUrl: string;
  credential: IssuedCredential;
}

export interface GitPort {
  status(workspaceId: string): Promise<GitStatusEntity>;
  commit(workspaceId: string, input: CommitPortInput): Promise<{ hash: string; changedFiles: number }>;
  push(workspaceId: string, input: RemoteGitInput): Promise<{ pushedCommits: number }>;
  sync(workspaceId: string, input: RemoteGitInput): Promise<{ pulledCommits: number }>;
}

export interface PullRequestPortInput {
  repoUrl: string;
  head: string;
  base: string;
  title: string;
  body?: string | undefined;
  credential: IssuedCredential;
}

export interface CommitStatusPortInput {
  repoUrl: string;
  ref: string;
  credential: IssuedCredential;
}

export interface GitProviderPort {
  openPullRequest(input: PullRequestPortInput): Promise<{ number: number; url: string; state: string }>;
  commitStatus(input: CommitStatusPortInput): Promise<CommitStatusEntity>;
}
