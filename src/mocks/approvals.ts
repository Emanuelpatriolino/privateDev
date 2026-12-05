import type { Approval } from "@/shared/types/domain";

import { AI_CLAUDE, AI_DEEPSEEK, AI_GEMINI, EMANUEL, SYSTEM } from "./actors";
import { YOULINKUP } from "./projects";

export const APPROVALS: Approval[] = [
  {
    id: "AP-1042",
    projectId: YOULINKUP.id,
    operation: "push",
    summary:
      "Claude solicita push de 3 commits para agent/claude-ana-frontend (6 arquivos, painel administrativo).",
    requester: AI_CLAUDE,
    workspace: "ws-agent-claude",
    branch: "agent/claude-ana-frontend",
    task: "Desenvolver painel administrativo",
    status: "pending",
    requestedAt: "2026-12-04T15:15:00-03:00",
    expiresAt: "2026-12-04T17:15:00-03:00",
  },
  {
    id: "AP-1041",
    projectId: YOULINKUP.id,
    operation: "run_network_command",
    summary:
      "Gemini solicita npm install com rede fora da allowlist (pacote @faker-js/faker).",
    requester: AI_GEMINI,
    workspace: "ws-agent-gemini",
    branch: "agent/gemini-rafael-tests",
    task: "Criar testes automatizados",
    status: "pending",
    requestedAt: "2026-12-04T16:02:00-03:00",
    expiresAt: "2026-12-04T18:02:00-03:00",
  },
  {
    id: "AP-1039",
    projectId: YOULINKUP.id,
    operation: "push",
    summary: "ChatGPT solicitou push de 1 commit para ws/emanuel-main.",
    requester: EMANUEL,
    workspace: "ws-emanuel",
    branch: "ws/emanuel-main",
    status: "approved",
    requestedAt: "2026-12-04T11:50:00-03:00",
    expiresAt: "2026-12-04T13:50:00-03:00",
    decidedBy: EMANUEL,
    decidedAt: "2026-12-04T11:52:00-03:00",
  },
  {
    id: "AP-1036",
    projectId: YOULINKUP.id,
    operation: "push",
    summary:
      "Claude tentou push direto em main (branch protegida) — negado automaticamente pela política.",
    requester: AI_CLAUDE,
    workspace: "ws-agent-claude",
    branch: "main",
    status: "denied",
    requestedAt: "2026-12-03T13:10:00-03:00",
    expiresAt: "2026-12-03T15:10:00-03:00",
    decidedBy: SYSTEM,
    decidedAt: "2026-12-03T13:10:00-03:00",
  },
  {
    id: "AP-1033",
    projectId: YOULINKUP.id,
    operation: "push",
    summary: "DeepSeek solicitou push para agent/deepseek-bruno-audit.",
    requester: AI_DEEPSEEK,
    workspace: "ws-agent-deepseek",
    branch: "agent/deepseek-bruno-audit",
    status: "expired",
    requestedAt: "2026-12-02T09:00:00-03:00",
    expiresAt: "2026-12-02T11:00:00-03:00",
  },
];
