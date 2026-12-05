# PrivateDev — Frontend

Ambiente privado de desenvolvimento colaborativo para pessoas e IAs, cada uma com suas próprias contas e ferramentas. Esta etapa entrega **o frontend completo, com dados mockados**.

Plano do produto: `docs/product/plano-final-plataforma.md`. Regras para agentes: `AGENTS.md`. Memória técnica: `CONTEXT.md`.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript estrito · Tailwind CSS 4 · Radix UI (padrão shadcn) · Monaco Editor · xterm.js · TanStack Query · Zustand · cmdk · react-resizable-panels · Lucide · sonner · next-themes.

## Requisitos

- Node.js 20+
- npm 10+

## Rodando

```bash
npm install
npm run dev          # http://localhost:3000
```

## Verificações

```bash
npm run lint         # ESLint, zero warnings (max-lines 300 imposto)
npm run typecheck    # tsc --noEmit, modo estrito completo
npm run build        # build de produção
npm run check        # typecheck + lint + build
```

## Estrutura

```
src/
├── app/            rotas (públicas, gestão, IDE, modo agente) — só compõem
├── features/       domínios: projects, workspace, editor, terminal, git, tasks,
│                   reviews, approvals, team, integrations, memory, activity,
│                   settings, agent-mode, auth, landing
├── components/     ui/ (primitivos) · layout/ · feedback/ · providers/ · common/
├── shared/         types/ · permissions/ · utils/ · constants/
├── mocks/          seeds tipados (YouLinkUp) — futuro prisma/seed
├── i18n/           catálogo de textos compartilhados (pt-BR)
└── styles/         tokens de design e globals.css
```

Interface em pt-BR; identificadores e rotas em inglês. Tema escuro padrão, com claro e sistema.
