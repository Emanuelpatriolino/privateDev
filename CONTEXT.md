# CONTEXT.md — Memória técnica do projeto

> Atualizar em mudanças estruturais, não a cada commit.

## O que é

PrivateDev: ambiente privado de desenvolvimento colaborativo para pessoas e IAs, cada uma com suas próprias contas e ferramentas. Editor, terminal, workspaces, tarefas e memória técnica. O GitHub é o repositório oficial; CI/CD e deploy ficam fora (Actions/Vercel), a plataforma só observa status.

## Princípios

1. Manual primeiro — tudo funciona sem IA.
2. A IA é colaboradora, nunca dependência; privilégio nunca maior que o de quem a autorizou.
3. Cada pessoa usa a própria conta, gratuita ou paga, de qualquer provedor.
4. Salvar ≠ Commit ≠ Push ≠ Merge ≠ Deploy — controles separados na UI.
5. O conhecimento pertence ao projeto (memória técnica), não à conversa de uma IA.
6. Capacidades de provedores são validadas, nunca presumidas.
7. Um núcleo, várias portas: manual, visual (modo agente), MCP, agente local, copiar e colar.

## Estado atual

**Escopo desta entrega: frontend completo, dados mockados (backend chega depois).**

Feito:
- Fundação: Next.js 16.5 (App Router, TS strict com `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes`), Tailwind 4, ESLint com max-lines 300 e zero warnings, tokens de design (tema escuro padrão, claro e sistema), fontes Inter + JetBrains Mono.
- Primitivos de UI próprios (padrão Radix/shadcn), feedback (empty/error/skeleton/confirm/toast) e shell de layout responsivo.
- Landing (3 pilares, 5 portas, linha do tempo do fluxo, princípio), login, registro, aceitar convite, entrada por link de acesso `/a/[token]` nos dois modos: visual (`pdl_demo` → modo agente) e **modo leitura por link** (`pdl_leitura` → índice de arquivos e visão raw paginada em texto puro, seção 7.8 do plano).
- Gestão: dashboard, settings (conta e organização), projetos (lista, criar/importar, visão geral), workspaces, git (sincronização com GitHub, commits, branches, CI/deploy como leitura), tarefas (quadro, responsável humano/IA), revisões (PRs), aprovações, equipe (papéis e matriz de permissões), integrações (provedores, capacidades, links, MCP, Laboratório, **tabela da seção 7.7 — o que uma IA de chat precisa para editar**, **copiar e colar com pacote de contexto e importar patch — seção 7.5**), memória técnica, atividade (auditoria), settings do projeto (políticas humano × IA, remotos, segredos, branches protegidas).
- IDE `/workspaces/[id]`: barra superior (salvar/commit/push separados, com confirmação e permissão), barra de atividades, explorer/busca/git, Monaco com abas e indicador de não salvo, Ctrl+S, diff, aviso de arquivo alterado por outro ator (concorrência por hash simulada), painel inferior com terminal interativo (xterm digitável, saída simulada), problemas e saída, painel direito (tarefa, Painel de Agentes com atividade ao vivo, memória), barra de status, paleta Ctrl+K, painéis redimensionáveis.
- Modo agente `/agent/**`: HTML simples e semântico para IAs (guia em `/agent` e `/agent/guide`, árvore de arquivos, raw, edição com baseHash, terminal com Executar).
- Store de arquivos neutro (`features/workspace/api/file-store.ts`) compartilhado entre Server Components e cliente (correção: `readFile` não pode vir de módulo `"use client"`).
- ADR-0009 (modo leitura por link e importação de patch); plano final atualizado em `docs/product/plano-final-plataforma.md` com as seções 7.7, 7.8 e a nota de ordem da Fase 5.
- Seeds mockados: projeto YouLinkUp com a equipe do exemplo (Emanuel/ChatGPT, Ana/Claude no frontend, Rafael/Gemini nos testes, Bruno/DeepSeek na auditoria).
- **Verificado no navegador**: 32 rotas compilando (incluindo as 3 novas do modo leitura e `/agent/guide`); lint/tsc/build 100% limpos; maior arquivo 290 linhas (165 arquivos de código). Modo leitura validado visualmente: entrada com as 5 condições, índice de arquivos, raw paginado com linhas numeradas; Integrações com a tabela 7.7, links e importar patch.

Pendente (próximas fases, fora deste escopo):
- Backend (`src/server/**` em camadas core/infra/adapters, Hono, Prisma/Postgres, Better Auth, WebSocket, runtime de contêiner, broker de credenciais Git, MCP).
- Trocar os hooks de `features/*/api/` por cliente tipado da API (TanStack Query já no lugar).
- i18n runtime (next-intl) — hoje pt-BR inline + catálogo parcial em `src/i18n/`; decidir ADR.
- Testes (Vitest + Playwright), `check:arch` (boundaries), ADRs de backend (0004–0008).

## Decisões (resumo; detalhes em docs/decisions/)

- Next.js App Router + React 19 + TS estrito; Tailwind 4 + Radix (padrão shadcn); Lucide; TanStack Query; Zustand só para estado de UI da IDE; cmdk; react-resizable-panels; Monaco; xterm; sonner; next-themes (ADR-0001/0002/0003).
- Tema escuro padrão, claro e sistema; acento violeta; verde/azul/âmbar/vermelho para sincronização (ADR-0003).
- Rotas em inglês, interface pt-BR.
- Frontend antes do backend, com fronteira de dados pronta para trocar (hooks por domínio).

## Problemas conhecidos

- Monaco carrega via CDN (jsdelivr) no navegador do usuário; bundle local é otimização futura.
- Terminal e operações Git são simulações de UI nesta fase (serviço Fake embutido nos mocks).

## Próximos passos

1. Aprovar o frontend navegável.
2. Fase 1 do plano final: núcleo e contratos (auth, organizações, projetos, RBAC, API Hono).
3. Substituir mocks por API mantendo os mesmos hooks.
