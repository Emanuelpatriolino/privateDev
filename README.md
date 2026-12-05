# PrivateDev

Ambiente privado de desenvolvimento colaborativo para pessoas e IAs, cada uma com suas próprias contas e ferramentas. Frontend completo navegável (dados mockados) + **Fase 1 do backend (núcleo e contratos)**: auth, organizações, projetos, RBAC, política e auditoria sobre Hono + Prisma/Postgres.

Plano do produto: `docs/product/plano-final-plataforma.md`. Regras para agentes: `AGENTS.md`. Memória técnica: `CONTEXT.md`.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript estrito · Tailwind CSS 4 · Radix UI (padrão shadcn) · Monaco Editor · xterm.js · TanStack Query · Zustand · cmdk · Hono (API `/api/v1`) · Better Auth · Prisma 7 + PostgreSQL · Vitest.

## Requisitos

- Node.js 20+
- npm 10+
- PostgreSQL 16 (backend; o frontend roda sem banco)

## Rodando o frontend

```bash
npm install
npm run dev          # http://localhost:3000
```

## Rodando o backend (Fase 1)

```bash
# 1. Variáveis de ambiente (.env, não versionado)
cat > .env <<'EOF'
DATABASE_URL=postgres://privatedev:privatedev@localhost:5432/privatedev
BETTER_AUTH_SECRET=troque-por-32-bytes-aleatorios
EOF

# 2. Cliente Prisma (obrigatório após clone: src/generated é gitignored)
npm run db:generate

# 3. Schema no banco (requer Postgres no ar)
npm run db:migrate

# 4. Dados de exemplo (DevColetiva + YouLinkUp + equipe)
npm run db:seed

npm run dev
# API:     /api/v1/health  (GET)
# Auth:    /api/auth/**    (Better Auth: cadastro, login, sessão)
# Sem env, /api/v1/** responde 503 — não há ator de desenvolvimento.
```

## Verificações

```bash
npm run lint         # ESLint, zero warnings (max-lines 300 imposto)
npm run typecheck    # tsc --noEmit, modo estrito completo
npm run test         # Vitest: núcleo com portas falsas + contrato HTTP
npm run build        # build de produção
npm run check        # typecheck + lint + test + build
```

## Estrutura

```
src/
├── app/            rotas (públicas, gestão, IDE, modo agente) — só compõem
├── features/       domínios: projects, workspace, editor, terminal, git, tasks,
│                   reviews, approvals, team, integrations, memory, activity,
│                   settings, agent-mode, auth, landing
├── components/     ui/ (primitivos) · layout/ · feedback/ · providers/ · common/
├── shared/         contracts/ (Zod) · types/ · permissions/ · utils/ · constants/
├── mocks/          seeds tipados do frontend (espelham prisma/seed)
├── styles/         tokens de design e globals.css
└── server/         backend em três camadas (plano, seção 5):
    ├── core/       TypeScript puro: authz, organizations, projects, audit,
    │               use-cases e portas — testado sem Next
    ├── infra/      Prisma (único ponto que importa o cliente), repositórios
    ├── adapters/   HTTP (Hono) e Better Auth — sem regra de negócio
    └── config/     env validada por Zod (preguiçosa para o build)
prisma/             schema, migrations, seed (YouLinkUp)
tests/              unit (core, portas falsas) e contrato HTTP da API
```

Interface em pt-BR; identificadores e rotas em inglês. Tema escuro padrão, com claro e sistema.
