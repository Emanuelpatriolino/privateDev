import type {
  AccessLink,
  AgentSession,
  AiProvider,
  ChatAiPath,
} from "@/shared/types/domain";

import {
  AI_CHATGPT,
  ANA,
  BRUNO,
  EMANUEL,
  RAFAEL,
} from "./actors";
import { YOULINKUP } from "./projects";

function cap(
  key: string,
  label: string,
  status: AiProvider["capabilities"][number]["status"],
  validatedAt?: string,
): AiProvider["capabilities"][number] {
  return {
    key,
    label,
    status,
    ...(validatedAt ? { validatedAt } : {}),
  };
}

export const PROVIDERS: AiProvider[] = [
  {
    id: "openai",
    name: "OpenAI (ChatGPT)",
    doors: ["visual", "connector", "copy_paste"],
    lastValidation: "2026-11-28T10:00:00-03:00",
    capabilities: [
      cap("web_access", "Acesso web", "validated", "2026-11-28T10:00:00-03:00"),
      cap("authenticated_access", "Acesso autenticado", "partial", "2026-11-28T10:00:00-03:00"),
      cap("read_files", "Ler arquivos", "validated", "2026-11-28T10:00:00-03:00"),
      cap("write_files", "Escrever arquivos", "validated", "2026-11-28T10:00:00-03:00"),
      cap("run_commands", "Executar comandos", "untested"),
      cap("commit_changes", "Commit", "validated", "2026-11-28T10:00:00-03:00"),
      cap("mcp_remote", "MCP remoto", "unsupported"),
      cap("custom_connector", "Conector personalizado", "untested"),
      cap("local_agent", "Agente local", "unsupported"),
    ],
  },
  {
    id: "anthropic",
    name: "Anthropic (Claude)",
    doors: ["visual", "mcp", "connector", "copy_paste"],
    lastValidation: "2026-12-02T09:30:00-03:00",
    capabilities: [
      cap("web_access", "Acesso web", "validated", "2026-12-02T09:30:00-03:00"),
      cap("authenticated_access", "Acesso autenticado", "validated", "2026-12-02T09:30:00-03:00"),
      cap("read_files", "Ler arquivos", "validated", "2026-12-02T09:30:00-03:00"),
      cap("write_files", "Escrever arquivos", "validated", "2026-12-02T09:30:00-03:00"),
      cap("run_commands", "Executar comandos", "validated", "2026-12-02T09:30:00-03:00"),
      cap("commit_changes", "Commit", "validated", "2026-12-02T09:30:00-03:00"),
      cap("mcp_remote", "MCP remoto", "validated", "2026-12-02T09:30:00-03:00"),
      cap("custom_connector", "Conector personalizado", "validated", "2026-12-02T09:30:00-03:00"),
      cap("local_agent", "Agente local", "untested"),
    ],
  },
  {
    id: "google",
    name: "Google (Gemini)",
    doors: ["visual", "mcp", "copy_paste"],
    lastValidation: "2026-11-30T14:00:00-03:00",
    capabilities: [
      cap("web_access", "Acesso web", "validated", "2026-11-30T14:00:00-03:00"),
      cap("authenticated_access", "Acesso autenticado", "partial", "2026-11-30T14:00:00-03:00"),
      cap("read_files", "Ler arquivos", "validated", "2026-11-30T14:00:00-03:00"),
      cap("write_files", "Escrever arquivos", "partial", "2026-11-30T14:00:00-03:00"),
      cap("run_commands", "Executar comandos", "validated", "2026-11-30T14:00:00-03:00"),
      cap("commit_changes", "Commit", "untested"),
      cap("mcp_remote", "MCP remoto", "untested"),
      cap("custom_connector", "Conector personalizado", "unsupported"),
      cap("local_agent", "Agente local", "unsupported"),
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    doors: ["mcp", "copy_paste"],
    lastValidation: "2026-12-01T08:00:00-03:00",
    capabilities: [
      cap("web_access", "Acesso web", "unsupported"),
      cap("authenticated_access", "Acesso autenticado", "unsupported"),
      cap("read_files", "Ler arquivos", "validated", "2026-12-01T08:00:00-03:00"),
      cap("write_files", "Escrever arquivos", "untested"),
      cap("run_commands", "Executar comandos", "untested"),
      cap("commit_changes", "Commit", "untested"),
      cap("mcp_remote", "MCP remoto", "untested"),
      cap("custom_connector", "Conector personalizado", "unsupported"),
      cap("local_agent", "Agente local", "unsupported"),
    ],
  },
];

export const ACCESS_LINKS: AccessLink[] = [
  {
    id: "lk-8f31",
    projectId: YOULINKUP.id,
    workspaceId: "ws-agent-claude",
    mode: "visual",
    scopes: ["fs:read", "fs:write", "run:sandbox", "git:commit"],
    expiresAt: "2026-12-05T15:00:00-03:00",
    uses: 4,
    createdBy: ANA,
    revoked: false,
    createdAt: "2026-12-02T14:00:00-03:00",
  },
  {
    id: "lk-2c94",
    projectId: YOULINKUP.id,
    workspaceId: "ws-agent-gemini",
    mode: "mcp",
    scopes: ["fs:read", "fs:write", "run:sandbox", "git:commit", "tasks:write"],
    expiresAt: "2026-12-06T12:00:00-03:00",
    uses: 11,
    createdBy: RAFAEL,
    revoked: false,
    createdAt: "2026-12-01T11:30:00-03:00",
  },
  {
    id: "lk-b8f9",
    projectId: YOULINKUP.id,
    workspaceId: "ws-agent-deepseek",
    mode: "readonly",
    scopes: ["fs:read"],
    expiresAt: "2026-12-02T08:00:00-03:00",
    uses: 2,
    createdBy: BRUNO,
    revoked: true,
    createdAt: "2026-11-30T08:00:00-03:00",
  },
];

export const AGENT_SESSIONS: AgentSession[] = [
  {
    id: "sess-claude-1",
    provider: "Claude",
    delegatedBy: "Ana Ribeiro",
    origin: "link",
    workspaceId: "ws-agent-claude",
    startedAt: "2026-12-04T14:58:00-03:00",
    lastActivityAt: "2026-12-04T15:14:00-03:00",
  },
  {
    id: "sess-gemini-1",
    provider: "Gemini",
    delegatedBy: "Rafael Lima",
    origin: "mcp",
    workspaceId: "ws-agent-gemini",
    startedAt: "2026-12-04T15:40:00-03:00",
    lastActivityAt: "2026-12-04T16:00:00-03:00",
  },
  {
    id: "sess-chatgpt-1",
    provider: "ChatGPT",
    delegatedBy: "Emanuel Costa",
    origin: "mcp",
    workspaceId: "ws-emanuel",
    startedAt: "2026-12-04T10:10:00-03:00",
    lastActivityAt: "2026-12-04T11:45:00-03:00",
  },
];

export const LAB_LAST_RUN = {
  ranAt: "2026-12-04T08:00:00-03:00",
  canaryTask:
    "Abrir link, ler arquivo, editar, salvar, executar echo e commitar",
  results: [
    { provider: "Claude", passed: 6, total: 6 },
    { provider: "ChatGPT", passed: 4, total: 6 },
    { provider: "Gemini", passed: 5, total: 6 },
    { provider: "DeepSeek", passed: 2, total: 6 },
  ],
  createdBy: EMANUEL,
  reviewedBy: AI_CHATGPT,
};

/**
 * Portas de edição por IA de chat, da mais confiável para a menos confiável
 * (seção 7.7 do plano). O caso de referência é o Claude no claude.ai; os
 * requisitos precisam ser revalidados por provedor e plano no spike S1.
 */
export const CHAT_AI_PATHS: ChatAiPath[] = [
  {
    order: 1,
    door: "Conector MCP da PrivateDev",
    gain: "Ferramentas como read_file, write_file e commit_changes; edição direta pelo chat, com o push passando por aprovação.",
    dependsOn:
      "O plano aceitar conector personalizado; o usuário confere nas configurações do provedor.",
    validation: "to_validate",
  },
  {
    order: 2,
    door: "API HTTP com token",
    gain: "Chamadas autenticadas feitas pelo ambiente de execução do chat.",
    dependsOn:
      "A PrivateDev expor uma API REST e o domínio estar liberado na rede do ambiente, que só alcança uma lista curta de domínios; o plano precisa permitir.",
    validation: "hypothesis",
  },
  {
    order: 3,
    door: "Agente de navegador",
    gain: "Clicar e digitar na interface; o modo agente simples (textarea, botão Salvar, terminal com input) tem chance de funcionar.",
    dependsOn: "Extensão ou navegador de agente instalado.",
    validation: "to_test",
  },
  {
    order: 4,
    door: "Copiar e colar",
    gain: "A IA recebe o arquivo ou o pacote de contexto e devolve um patch, que a PrivateDev aplica.",
    dependsOn: "Nada.",
    validation: "available",
  },
];
