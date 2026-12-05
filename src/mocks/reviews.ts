import type { PullRequest } from "@/shared/types/domain";

import { AI_CLAUDE, ANA, EMANUEL } from "./actors";
import { YOULINKUP } from "./projects";

export const PULL_REQUESTS: PullRequest[] = [
  {
    id: "pr-42",
    projectId: YOULINKUP.id,
    number: 42,
    title: "Painel administrativo — telas de métricas",
    branch: "agent/claude-ana-frontend",
    targetBranch: "main",
    author: AI_CLAUDE,
    state: "open",
    checks: [
      { name: "lint", state: "success" },
      { name: "testes", state: "failed" },
      { name: "typecheck", state: "success" },
    ],
    comments: 3,
    createdAt: "2026-12-04T15:30:00-03:00",
    ciStatus: "failed",
    deployStatus: "none",
  },
  {
    id: "pr-41",
    projectId: YOULINKUP.id,
    number: 41,
    title: "Validação do webhook do Pagar.me",
    branch: "hotfix/webhook-validation",
    targetBranch: "main",
    author: ANA,
    state: "open",
    checks: [
      { name: "lint", state: "success" },
      { name: "testes", state: "success" },
      { name: "typecheck", state: "success" },
    ],
    comments: 1,
    createdAt: "2026-12-02T17:00:00-03:00",
    ciStatus: "passed",
    deployStatus: "deployed",
  },
  {
    id: "pr-39",
    projectId: YOULINKUP.id,
    number: 39,
    title: "Migração para Next 16 e React 19",
    branch: "chore/next-16",
    targetBranch: "main",
    author: EMANUEL,
    state: "merged",
    checks: [
      { name: "lint", state: "success" },
      { name: "testes", state: "success" },
    ],
    comments: 5,
    createdAt: "2026-11-29T10:00:00-03:00",
    ciStatus: "passed",
    deployStatus: "deployed",
  },
];
