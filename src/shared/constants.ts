import type {
  CapabilityStatus,
  ChatAiPathValidation,
  MemoryType,
  TaskStatus,
} from "@/shared/types/domain";
import type { SyncState } from "@/shared/types/core";
import type { Role } from "@/shared/types/core";

export const SYNC_STATE_META: Record<
  SyncState,
  { label: string; variant: "success" | "info" | "warning" | "danger" }
> = {
  synced: { label: "Sincronizado", variant: "success" },
  ahead: { label: "À frente", variant: "info" },
  behind: { label: "Atrás", variant: "warning" },
  divergent: { label: "Divergente", variant: "warning" },
  conflict: { label: "Conflito", variant: "danger" },
};

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; order: number }
> = {
  backlog: { label: "Backlog", order: 0 },
  todo: { label: "A fazer", order: 1 },
  in_progress: { label: "Em progresso", order: 2 },
  review: { label: "Revisão", order: 3 },
  done: { label: "Concluído", order: 4 },
};

export const MEMORY_TYPE_META: Record<MemoryType, { label: string }> = {
  decision: { label: "Decisão" },
  convention: { label: "Convenção" },
  bug: { label: "Problema conhecido" },
  audit: { label: "Auditoria" },
  test: { label: "Teste" },
  next_step: { label: "Próxima etapa" },
};

export const CAPABILITY_STATUS_META: Record<
  CapabilityStatus,
  { label: string; variant: "success" | "info" | "warning" | "danger" | "neutral" }
> = {
  validated: { label: "Validado", variant: "success" },
  partial: { label: "Parcial", variant: "warning" },
  untested: { label: "Não testado", variant: "neutral" },
  unsupported: { label: "Não suportado", variant: "info" },
  blocked: { label: "Bloqueado", variant: "danger" },
};

export const ROLE_BADGE_VARIANT: Record<
  Role,
  "accent" | "info" | "success" | "warning" | "neutral"
> = {
  owner: "accent",
  admin: "info",
  developer: "success",
  reviewer: "warning",
  viewer: "neutral",
};

/** Navegação interna de projeto (identificadores em inglês, rótulos pt-BR). */
export const PROJECT_NAV = [
  { key: "overview", label: "Visão geral", suffix: "" },
  { key: "workspaces", label: "Workspaces", suffix: "/workspaces" },
  { key: "git", label: "Git", suffix: "/git" },
  { key: "tasks", label: "Tarefas", suffix: "/tasks" },
  { key: "reviews", label: "Revisões", suffix: "/reviews" },
  { key: "approvals", label: "Aprovações", suffix: "/approvals" },
  { key: "team", label: "Equipe", suffix: "/team" },
  { key: "integrations", label: "Integrações", suffix: "/integrations" },
  { key: "memory", label: "Memória", suffix: "/memory" },
  { key: "activity", label: "Atividade", suffix: "/activity" },
  { key: "settings", label: "Configurações", suffix: "/settings" },
] as const;

export const IDE_ACTIVITY_VIEWS = [
  { key: "explorer", label: "Explorer", icon: "folder" },
  { key: "search", label: "Busca", icon: "search" },
  { key: "git", label: "Git", icon: "git" },
] as const;

/** Tokens de demonstração dos links de acesso (fase frontend, sem backend). */
export const DEMO_VISUAL_TOKEN = "pdl_demo";
export const DEMO_READ_TOKEN = "pdl_leitura";

/** Linhas por página na visão raw do modo leitura (seção 7.8 do plano). */
export const READ_PAGE_SIZE = 200;

/** Rótulo dos status de validação das portas de edição por chat (7.7). */
export const CHAT_AI_PATH_META: Record<
  ChatAiPathValidation,
  { label: string; variant: "success" | "info" | "warning" | "neutral" }
> = {
  to_validate: { label: "A validar", variant: "warning" },
  hypothesis: { label: "Hipótese", variant: "neutral" },
  to_test: { label: "A testar", variant: "info" },
  available: { label: "Disponível", variant: "success" },
};
