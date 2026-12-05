import type { Workspace } from "@/shared/types/core";

import { AI_CLAUDE, AI_DEEPSEEK, AI_GEMINI, ANA, EMANUEL } from "./actors";
import { YOULINKUP } from "./projects";

export const WORKSPACES: Workspace[] = [
  {
    id: "ws-emanuel",
    projectId: YOULINKUP.id,
    owner: EMANUEL,
    type: "personal",
    branch: "ws/emanuel-main",
    state: "running",
    syncState: "ahead",
    unsavedFiles: 1,
    container: "pd-ws-emanuel-7f31",
    createdAt: "2026-11-28T09:00:00-03:00",
  },
  {
    id: "ws-ana",
    projectId: YOULINKUP.id,
    owner: ANA,
    type: "personal",
    branch: "ws/ana-frontend",
    state: "running",
    syncState: "divergent",
    unsavedFiles: 0,
    container: "pd-ws-ana-2c94",
    createdAt: "2026-11-28T09:05:00-03:00",
  },
  {
    id: "ws-agent-claude",
    projectId: YOULINKUP.id,
    owner: AI_CLAUDE,
    type: "agent",
    branch: "agent/claude-ana-frontend",
    state: "running",
    syncState: "ahead",
    unsavedFiles: 0,
    container: "pd-ws-claude-a1b7",
    createdAt: "2026-12-02T14:00:00-03:00",
  },
  {
    id: "ws-agent-gemini",
    projectId: YOULINKUP.id,
    owner: AI_GEMINI,
    type: "agent",
    branch: "agent/gemini-rafael-tests",
    state: "running",
    syncState: "behind",
    unsavedFiles: 0,
    container: "pd-ws-gemini-e5d2",
    createdAt: "2026-12-01T11:30:00-03:00",
  },
  {
    id: "ws-agent-deepseek",
    projectId: YOULINKUP.id,
    owner: AI_DEEPSEEK,
    type: "agent",
    branch: "agent/deepseek-bruno-audit",
    state: "idle",
    syncState: "synced",
    unsavedFiles: 0,
    container: "pd-ws-deepseek-b8f9",
    createdAt: "2026-11-30T08:20:00-03:00",
  },
  {
    id: "ws-arquivado",
    projectId: YOULINKUP.id,
    owner: ANA,
    type: "personal",
    branch: "ws/ana-spike-mobile",
    state: "archived",
    syncState: "synced",
    unsavedFiles: 0,
    container: "—",
    createdAt: "2026-11-10T15:00:00-03:00",
  },
];

export const WORKSPACE_STATES_LABELS: Record<
  Workspace["state"],
  string
> = {
  provisioning: "Provisionando",
  running: "Em execução",
  idle: "Ocioso",
  archived: "Arquivado",
};
