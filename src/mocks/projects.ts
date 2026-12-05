import type { Project } from "@/shared/types/core";

export const YOULINKUP: Project = {
  id: "proj-youlinkup",
  orgId: "org-devcoletiva",
  name: "YouLinkUp",
  slug: "youlinkup",
  description:
    "Plataforma de links personalizados: bio link, encurtador e painel de métricas.",
  defaultBranch: "main",
  remotes: [
    {
      provider: "github",
      url: "https://github.com/devcoletiva/youlinkup.git",
      installationId: "gh-app-4711",
    },
  ],
  syncState: "ahead",
  language: "Next.js + TypeScript",
  openTasks: 8,
  pendingApprovals: 2,
  activeAgents: 3,
  updatedAt: "2026-12-04T16:20:00-03:00",
};

export const BOT_ATENDIMENTO: Project = {
  id: "proj-bot-atendimento",
  orgId: "org-devcoletiva",
  name: "Bot de Atendimento",
  slug: "bot-atendimento",
  description: "Bot de WhatsApp com fila de atendimento e resumos por IA.",
  defaultBranch: "main",
  remotes: [
    {
      provider: "github",
      url: "https://github.com/devcoletiva/bot-atendimento.git",
      installationId: "gh-app-4712",
    },
  ],
  syncState: "synced",
  language: "Node.js + TypeScript",
  openTasks: 3,
  pendingApprovals: 0,
  activeAgents: 0,
  updatedAt: "2026-12-03T09:12:00-03:00",
};

export const SITE_INSTITUCIONAL: Project = {
  id: "proj-site-institucional",
  orgId: "org-devcoletiva",
  name: "Site Institucional",
  slug: "site-institucional",
  description: "Site público da DevColetiva com blog e páginas de serviços.",
  defaultBranch: "main",
  remotes: [
    {
      provider: "github",
      url: "https://github.com/devcoletiva/site-institucional.git",
      installationId: "gh-app-4713",
    },
  ],
  syncState: "divergent",
  language: "Astro",
  openTasks: 1,
  pendingApprovals: 0,
  activeAgents: 0,
  updatedAt: "2026-12-01T18:40:00-03:00",
};

export const PROJECTS: Project[] = [
  YOULINKUP,
  BOT_ATENDIMENTO,
  SITE_INSTITUCIONAL,
];
