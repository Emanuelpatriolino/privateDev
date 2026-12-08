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

**Escopo atual: frontend completo + Fases 1, 2 e 3 completas + Fase 4 (fatia 1: execução real de comandos) entregues.**

Feito (frontend):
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

Feito (Fase 1 — backend, núcleo e contratos):
- Camadas do plano (seção 5): `src/server/core` (TypeScript puro, zero imports de Next/Prisma/Docker), `src/server/infra` (Prisma + `server-only`) e `src/server/adapters` (HTTP/Hono e ponte Better Auth). Núcleo testado sem Next (Vitest, portas falsas).
- Pipeline único de caso de uso (`defineUseCase`): política humano × IA → autorizar (matriz de papéis ∩ concessões) → validar (Zod) → executar → auditar. Erros de domínio viram 400/403/404/409/202 na borda HTTP.
- RBAC com a matriz da seção 6.2 (`shared/permissions`) e política por operação da seção 6.3 (`core/authz/policy.ts`), incluindo linhas fixas (IA nunca gere membros) e `PendingApprovalError` para "pedir".
- Domínios Fase 1: organizações (criar, convidar com hash de token, trocar papel, remover, listar), projetos (criar, listar, detalhe — isolamento por `orgId`), auditoria (registro somente inclusão + leitura).
- Prisma 7 + Postgres (ADR-0007 aceito): schema com Better Auth (User/Session/Account/Verification) + domínio (Organization/Membership/Invitation/Project/AuditEvent), migration inicial `0_init` gerada offline, cliente gerado em `src/generated` (gitignored).
- Better Auth para identidade/sessão (ADR-0010); organizações e papéis são domínio próprio. Rotas `/api/auth/**` (cadastro/login/sessão) e `/api/v1/**` (Hono) montadas com criação preguiçosa — build não exige segredos.
- Contratos Zod compartilhados em `src/shared/contracts` (organização, projeto, auditoria) — tipos ponta a ponta entre núcleo, API e testes.
- Qualidade: `npm run check` = typecheck + lint (zero warnings) + Vitest + build, todos verdes. 27 testes (núcleo com portas falsas + contrato HTTP do esqueleto). Regra de 300 linhas respeitada.

Feito (Fase 2 — design system e gestão com dados reais):
- Cliente HTTP tipado (`lib/api/api-client.ts`) e Better Auth no navegador (`lib/auth-client.ts`) — login, registro, sessão e aceite de convite reais nas telas públicas.
- Jornada de organizações no backend: `POST /v1/organizations`, `GET /v1/me/organizations`, membros (listar/trocar papel/remover), convites (criar, listar pendentes, revogar) e aceite por token com hash — tudo pelo pipeline `defineUseCase` (política + matriz + Zod + auditoria).
- Novos casos de uso da Fase 2: `listInvitations` e `revokeInvitation` (operação fixa `invitation.revoke`: IA nunca revoga), rotas `GET/DELETE /v1/organizations/:orgId/invitations[/:id]`, convite consumido vira 409 e revogação registra `invitation.revoked` na auditoria.
- Dashboard com dados reais: stats e projetos via API, atividade recente lida da auditoria (`useOrgAudit`), tarefas com estado vazio honesto (quadro real chega na Fase 7).
- Equipe com dados reais: membros, troca de papel, remoção, matriz de permissões e painel de convites pendentes com revogação (`invitations-table.tsx`); fundar organização e settings de organização reais.
- Atividade do projeto real: `useProjectAudit` (auditoria por organização com filtro de projeto) nas telas de atividade e visão geral; `AuditAction` ampliado com as ações da Fase 1/2 e rótulos no feed.
- Contratos Zod novos: `invitationDto`, `listInvitations`, `revokeInvitation` — tipos ponta a ponta núcleo → API → UI.
- Qualidade: `npm run check` verde (typecheck + lint zero warnings + Vitest + build); 39 testes (6 novos de convites pendentes/revogação com portas falsas); fakes divididos em `fakes.ts` + `fakes-storage.ts` para respeitar o limite de 300 linhas.

Feito (Fase 3 — workspaces e arquivos, primeira fatia):
- Modelo `Workspace` no Prisma (projeto, owner, branch, status, container_ref) com migration `1_workspace`; cliente gerado em `src/generated`.
- Porta `WorkspaceRuntime` (ADR-0006) com implementação local fs (`infra/runtime/local-runtime.ts`): provisionamento, listagem, leitura e escrita com **concorrência por hash** — escrever sem o hash do conteúdo lido vira 409; fuga de diretório (`../`) vira 400. Docker rootless troca a implementação na Fase 4 sem tocar no núcleo.
- Casos de uso: `createWorkspace` (política `workspace.create`: humano permite, IA pede aprovação), `listWorkspaces`, `listFiles`, `readFile`, `saveFile` (permissão `files.write`; salvar nunca commita — ação `file.saved` na auditoria).
- Rotas: `POST/GET /v1/projects/:projectId/workspaces`, `GET /v1/workspaces/:id/files`, `GET/PUT /v1/workspaces/:id/file`; papel resolvido pela organização dona do projeto (`requireProjectRole`).
- Contratos Zod em `src/shared/contracts/workspace.ts` (workspace, FileEntry, FileContent, save com baseHash).
- Workspaces reais no frontend: listagem, criação (branch opcional, padrão do projeto) e estados de carregando/vazio/erro; IDE continua no store mockado (integrar Monaco à API é a segunda fatia).
- **Fase 3, segunda fatia — IDE sobre dados reais**: `/workspaces/[id]` lê `params` (Promise do Next 16) e liga o store ao workspace real (`initWorkspace`); explorer lista a árvore real (`useWorkspaceFileTree` + `buildFileTree` a partir da lista plana da API); abrir arquivo busca `GET /v1/workspaces/:id/file` com cache por hash; `Ctrl+S` salva via `PUT` com `baseHash` — 409 vira conflito com recarga do conteúdo atual; `receiveExternalChange` real relê o arquivo e só sinaliza conflito se o disco divergiu (a simulação de 25s segue só no modo mock, que continua disponível para demos).
- Camada nova: `features/workspace/api/workspace-files.ts` (leitura/salvamento reais com as mesmas formas do file-store) e `file-tree.ts` (função pura lista plana → árvore); cliente HTTP ganhou `api.put`.
- Ainda mockado na IDE: painel Git (Fase 4); o terminal passou a ser real na Fase 4, fatia 1.
- **Fase 3, continuação**: busca do painel lateral e paleta de comandos (`Ctrl+K`) passam a listar os arquivos reais do workspace (`flattenPaths` sobre a árvore da API) — no modo mock continuam sobre os seeds; busca por conteúdo e diff real ficam para a Fase 4/5.
- Qualidade: `npm run check` verde; 50 testes (11 novos: 7 de jornada workspace/arquivos com fakes + 4 do runtime local com fs real em tmpdir); fakes em `fakes.ts` + `fakes-storage.ts` (199 linhas); store da IDE em 292 linhas com ações extraídas para respeitar max-lines-per-function.

Feito (Fase 4 — terminal e Git, fatia 1: execução real):
- Porta `ExecPort` no núcleo (seção 6.6) com implementação local (`infra/exec/local-exec.ts`): um processo por comando via shell, `cwd` na raiz do workspace com bloqueio de fuga de diretório, timeout de 30s, captura de stdout/stderr limitada a 64KB por stream. `docker exec` rootless substitui esta implementação na fatia seguinte sem tocar no núcleo.
- Caso de uso `runCommand` (permissão `terminal.use`; política `command.run`: humano permite, IA pede aprovação — 202 — até haver concessão e contêiner com rede restrita). Auditoria `command.run` com exit code e duração.
- Rota `POST /v1/workspaces/:id/exec`; contratos Zod em `src/shared/contracts/exec.ts` (comando ≤500 chars, cwd opcional, saída ≤64KB).
- Terminal real no cliente: `TerminalView` chama `runWorkspaceCommand` quando há workspace real (pendência de aprovação vira aviso ⏳ no xterm); modo mock segue para demos.
- Qualidade: `npm run check` verde; 54 testes (4 novos de execução: owner com auditoria, viewer 403, IA 202, workspace 404).

Pendente (próximas fases, fora deste escopo):
- WebSocket (`server.ts` customizado) com xterm ao vivo e sessões persistentes de terminal; broker de credenciais Git, GitHub App, commit/push/PR (Fase 4); MCP (Fase 6).
- Busca por conteúdo e diff real na IDE (Fase 4/5); painel Git real é Fase 4.
- Fluxo de aprovações humano completo (Fase 5) — hoje `PendingApprovalError` responde 202.
- i18n runtime (next-intl) — hoje pt-BR inline + catálogo parcial em `src/i18n/`; decidir ADR.
- Testes de integração com Postgres real no CI e `check:arch` (boundaries).

## Decisões (resumo; detalhes em docs/decisions/)

- Next.js App Router + React 19 + TS estrito; Tailwind 4 + Radix (padrão shadcn); Lucide; TanStack Query; Zustand só para estado de UI da IDE; cmdk; react-resizable-panels; Monaco; xterm; sonner; next-themes (ADR-0001/0002/0003).
- Tema escuro padrão, claro e sistema; acento violeta; verde/azul/âmbar/vermelho para sincronização (ADR-0003).
- Rotas em inglês, interface pt-BR.
- Frontend antes do backend, com fronteira de dados pronta para trocar (hooks por domínio).

## Problemas conhecidos

- Monaco carrega via CDN (jsdelivr) no navegador do usuário; bundle local é otimização futura.
- Terminal e operações Git são simulações de UI nesta fase (serviço Fake embutido nos mocks).
- A API exige sessão Better Auth real: sem `DATABASE_URL`/`BETTER_AUTH_SECRET`, `/api/v1/**` responde 503/401 — não há ator de desenvolvimento.

## Próximos passos

1. Fase 4 (continuação): WebSocket + xterm ao vivo com sessões, Docker rootless para execução isolada, e depois Git (broker de credenciais, GitHub App, commit/push/PR); busca por conteúdo e diff reais.
2. CI com Postgres para os testes de integração dos repositórios.
3. Fase 5: acesso por IA (links, modo agente com escrita, aprovação de push).
