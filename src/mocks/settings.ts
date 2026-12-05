import { EMANUEL } from "./actors";

/* Políticas por operação — humano × IA (seção 6.3 do plano). */
export type PolicyLevel = "allow" | "ask" | "deny" | "role" | "external";

export interface PolicyRow {
  operation: string;
  human: PolicyLevel;
  ai: PolicyLevel;
  note?: string;
}

export const POLICIES: PolicyRow[] = [
  { operation: "Ler árvore, arquivos e busca", human: "allow", ai: "allow" },
  { operation: "Escrever em workspace de agente", human: "allow", ai: "allow", note: "Sempre com baseHash" },
  { operation: "Escrever no workspace do dono", human: "allow", ai: "ask" },
  { operation: "Executar comandos", human: "allow", ai: "allow", note: "Sandbox; rede fora da allowlist pede aprovação" },
  { operation: "Commit local", human: "allow", ai: "allow", note: "Autoria identificada" },
  { operation: "Push de branch própria", human: "allow", ai: "ask", note: "Via broker de credenciais" },
  { operation: "Push em branch protegida", human: "deny", ai: "deny", note: "Fixa; o GitHub também protege" },
  { operation: "Criar pull request", human: "allow", ai: "allow" },
  { operation: "Aprovar ou mesclar PR", human: "role", ai: "deny", note: "Fixa" },
  { operation: "Membros, credenciais e links", human: "role", ai: "deny", note: "Fixa" },
  { operation: "Deploy", human: "external", ai: "external", note: "CI/CD externo; só observado" },
];

export const POLICY_LABELS: Record<PolicyLevel, string> = {
  allow: "Permitir",
  ask: "Pedir aprovação",
  deny: "Negar",
  role: "Conforme o papel",
  external: "Fora da plataforma",
};

export const PROTECTED_BRANCHES = ["main", "release/*"];

export const PROJECT_SECRETS = [
  { key: "STRIPE_API_KEY", updatedBy: EMANUEL, updatedAt: "2026-11-20T10:00:00-03:00" },
  { key: "PAGARME_WEBHOOK_SECRET", updatedBy: EMANUEL, updatedAt: "2026-12-02T16:00:00-03:00" },
  { key: "VERCEL_TOKEN", updatedBy: EMANUEL, updatedAt: "2026-11-05T09:00:00-03:00" },
];

/* Configurações de conta (mock) */
export const ACCOUNT_SESSIONS = [
  {
    id: "sess-1",
    device: "MacBook Pro — Chrome",
    location: "São Paulo, BR",
    lastActive: "2026-12-04T16:30:00-03:00",
    current: true,
  },
  {
    id: "sess-2",
    device: "iPhone 15 — Safari",
    location: "São Paulo, BR",
    lastActive: "2026-12-04T08:12:00-03:00",
    current: false,
  },
];

export const API_TOKENS = [
  {
    id: "tok-1",
    name: "privatedev-agent (CLI local)",
    scopes: ["tasks:read", "memory:read"],
    createdAt: "2026-11-25T10:00:00-03:00",
    lastUsed: "2026-12-04T07:55:00-03:00",
  },
  {
    id: "tok-2",
    name: "CI de leitura (GitHub Actions)",
    scopes: ["projects:read"],
    createdAt: "2026-10-12T10:00:00-03:00",
    lastUsed: "2026-12-03T02:10:00-03:00",
  },
];
