import type { AuditEvent } from "@/shared/types/domain";

import {
  AI_CHATGPT,
  AI_CLAUDE,
  AI_DEEPSEEK,
  AI_GEMINI,
  ANA,
  EMANUEL,
  SYSTEM,
} from "./actors";
import { BOT_ATENDIMENTO, SITE_INSTITUCIONAL, YOULINKUP } from "./projects";

export const AUDIT_EVENTS: AuditEvent[] = [
  {
    id: "evt-1",
    projectId: YOULINKUP.id,
    action: "git.push_requested",
    actor: AI_CLAUDE,
    target: "Push solicitado para agent/claude-ana-frontend (3 commits)",
    createdAt: "2026-12-04T15:15:00-03:00",
  },
  {
    id: "evt-2",
    projectId: YOULINKUP.id,
    action: "file.saved",
    actor: AI_CLAUDE,
    target: "src/app/(app)/painel/page.tsx",
    createdAt: "2026-12-04T15:12:00-03:00",
  },
  {
    id: "evt-3",
    projectId: YOULINKUP.id,
    action: "file.saved",
    actor: EMANUEL,
    target: "src/lib/db.ts",
    createdAt: "2026-12-04T11:47:00-03:00",
  },
  {
    id: "evt-4",
    projectId: YOULINKUP.id,
    action: "git.commit",
    actor: EMANUEL,
    target: "e4f5a6b — fix: normaliza slug de links com acento",
    createdAt: "2026-12-04T11:48:00-03:00",
  },
  {
    id: "evt-5",
    projectId: YOULINKUP.id,
    action: "command.run",
    actor: AI_GEMINI,
    target: "npm test -- --coverage",
    createdAt: "2026-12-03T17:08:00-03:00",
  },
  {
    id: "evt-6",
    projectId: YOULINKUP.id,
    action: "memory.added",
    actor: AI_DEEPSEEK,
    target: "Auditoria de segurança da Fase 0",
    createdAt: "2026-12-03T14:10:00-03:00",
  },
  {
    id: "evt-7",
    projectId: YOULINKUP.id,
    action: "approval.granted",
    actor: EMANUEL,
    target: "AP-1039 — push do ChatGPT aprovado",
    createdAt: "2026-12-04T11:52:00-03:00",
  },
  {
    id: "evt-8",
    projectId: YOULINKUP.id,
    action: "git.push",
    actor: AI_CHATGPT,
    target: "1 commit enviado para ws/emanuel-main",
    createdAt: "2026-12-04T11:53:00-03:00",
  },
  {
    id: "evt-9",
    projectId: YOULINKUP.id,
    action: "link.created",
    actor: ANA,
    target: "lk-8f31 — modo visual para ws-agent-claude",
    createdAt: "2026-12-02T14:00:00-03:00",
  },
  {
    id: "evt-10",
    projectId: YOULINKUP.id,
    action: "git.merge",
    actor: EMANUEL,
    target: "PR #39 mesclado em main",
    createdAt: "2026-11-29T14:00:00-03:00",
  },
  {
    id: "evt-11",
    projectId: BOT_ATENDIMENTO.id,
    action: "workspace.created",
    actor: ANA,
    target: "ws/ana-bot-atendimento",
    createdAt: "2026-12-03T09:10:00-03:00",
  },
  {
    id: "evt-12",
    projectId: SITE_INSTITUCIONAL.id,
    action: "member.invited",
    actor: EMANUEL,
    target: "mila@devcoletiva.dev (Reviewer)",
    createdAt: "2026-12-01T18:45:00-03:00",
  },
];

export const SYSTEM_EVENTS: AuditEvent[] = AUDIT_EVENTS.filter(
  (event) => event.actor.id === SYSTEM.id,
);
