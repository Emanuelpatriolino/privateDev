# PrivateDev — Contexto do Projeto (Frontend)

> Fonte única de verdade para qualquer agente (humano ou IA) que trabalhe neste código.
> Leia este arquivo inteiro antes de escrever qualquer linha de código.
> Regras de execução e qualidade: `agents.md` e `AGENTS.md`.
> Plano consolidado da plataforma (fonte do produto): `docs/product/plano-final-plataforma.md` — versão atualizada com as seções 7.7 (o que uma IA de chat precisa para editar) e 7.8 (modo leitura por link) e a nota de ordem na Fase 5.

---

## 1. O que é a PrivateDev

Ambiente privado de desenvolvimento colaborativo em que pessoas e IAs trabalham no mesmo projeto, cada uma com suas próprias contas e ferramentas. Editor, terminal, workspaces, tarefas e memória técnica. O GitHub é o repositório oficial; CI/CD e deploy ficam fora (Actions/Vercel) e a plataforma só observa o status.

**Proposta central:** seu código, seu servidor, seus colaboradores e as IAs que cada pessoa já utiliza (contas gratuitas ou pagas, de qualquer provedor).

A IA é opcional. O MCP é opcional. O desenvolvimento manual é totalmente independente de qualquer IA. A PrivateDev não vende inteligência: oferece o ambiente onde pessoas e as IAs que elas já possuem constroem software juntas.

### Princípios que o frontend precisa comunicar e respeitar

1. **Manual primeiro.** Tudo funciona sem IA: editor, terminal, git, tarefas.
2. **IA como colaboradora, nunca como dependência.** Privilégio nunca maior que o de quem a autorizou; autoria sempre identificada (pessoa + provedor).
3. **Cada pessoa usa a própria conta**, gratuita ou paga, de qualquer provedor. Nenhuma API paga é obrigatória.
4. **Operações separadas.** Salvar ≠ Commit ≠ Push ≠ Merge ≠ Deploy. Cada etapa tem controle, permissão e feedback próprios na interface.
5. **O GitHub é o repositório oficial.** O push sai daqui para lá; merge e branches protegidas nunca são da IA.
6. **O conhecimento pertence ao projeto.** Memória técnica compartilhada, não histórico de conversa de uma IA.
7. **Capacidades de provedores são validadas, nunca presumidas.** A matriz alimenta o Laboratório de compatibilidade.
8. **Um núcleo, várias portas.** Todas as formas de acesso usam as mesmas regras (seção 2.2 do plano).

### As cinco portas de acesso (seção 2.2 do plano)

| Porta | Como funciona | Depende de |
| --- | --- | --- |
| Manual | A pessoa usa a IDE no navegador | Nada; sempre disponível |
| Visual | IA com navegação abre o link autorizado e opera o modo agente | Navegação do provedor e do plano (spike S1) |
| MCP / conector | Ferramentas estruturadas do servidor MCP | Conector personalizado no plano (opcional) |
| Agente local | CLI na máquina do desenvolvedor | Instalação local |
| Copiar e colar | Pacote de contexto sai daqui; patch da IA entra e é validado | Nada; funciona com qualquer IA |

Complemento da porta visual para IAs de chat: **modo leitura por link** (seção 7.8) — a IA lê o projeto em texto puro e devolve um diff, aplicado pela importação de patch (seção 7.5).

---

## 2. Escopo desta entrega

**SOMENTE FRONTEND**, com dados mockados (o backend entra nas Fases 0–1 do plano final).

- Toda a interface navegável: landing, autenticação, dashboard, IDE, git, tarefas, revisões, aprovações, equipe, integrações, memória, atividade, configurações.
- Modo agente `/agent/**` (porta visual) e modo leitura por link `/a/[token]` (seção 7.8), ambos com HTML simples e semântico.
- Integrações inclui a tabela "o que uma IA de chat precisa para editar" (seção 7.7), matriz de capacidades, Laboratório, links de acesso e copiar e colar (pacote de contexto + importar patch).
- Monaco Editor integrado de verdade (leitura/edição em memória dos arquivos mockados).
- Terminal, Git e IA são **simulações de UI** nesta fase (fluxos e estados corretos, sem execução real).

---

## 3. Stack técnica

| Camada | Escolha |
| --- | --- |
| Framework | Next.js (App Router) + React + TypeScript strict |
| Estilo | Tailwind CSS 4 com tokens de design centralizados (tema escuro padrão, claro e sistema) |
| Componentes base | Biblioteca própria em `src/components/ui/` (padrão shadcn: Radix + Tailwind) |
| Editor | Monaco Editor (`@monaco-editor/react`) |
| Estado | TanStack Query (dados) + Zustand (só estado de UI da IDE) |
| Ícones | Lucide React |
| Qualidade | ESLint (`max-lines` 300, zero warnings) + `tsc --noEmit` limpos, obrigatórios |
| Dados | Mocks tipados em `src/mocks/` (formato do contrato futuro da API) |

---

## 4. Telas do produto (mapa completo, rotas em inglês e interface em pt-BR)

### 4.1 Públicas

| Rota | Tela | Conteúdo |
| --- | --- | --- |
| `/` | Landing | Frase central, 3 pilares, 5 portas de acesso, linha do tempo do fluxo, princípio fundamental, CTA |
| `/login` | Entrar | E-mail/senha, estados de erro, link para cadastro |
| `/register` | Criar conta | Formulário, aceite de termos |
| `/invitations/[token]` | Aceitar convite | Papel proposto, aceite/recusa |
| `/a/[token]` | Entrada por link de acesso | Token visual (`pdl_demo`) → modo agente; token de leitura (`pdl_leitura`) → modo leitura por link (7.8); token inválido/revogado → estado de erro |
| `/a/[token]/arquivos` | Modo leitura — índice | Lista de arquivos como links simples, sem JS, sem login |
| `/a/[token]/arquivo/[...path]` | Modo leitura — arquivo | Texto puro em `<pre>`, paginação por linhas (arquivos grandes), banner somente leitura e orientação para devolver diff |

### 4.2 Autenticadas — nível conta

| Rota | Tela | Conteúdo |
| --- | --- | --- |
| `/dashboard` | Meus projetos | Cards de projetos, organizações, atividade recente, criar projeto |
| `/settings` | Conta | Perfil, segurança, sessões, tokens |
| `/settings/organization` | Organização | Dados da organização |

### 4.3 Autenticadas — nível projeto (`/projects/[id]/...`)

| Rota | Tela | Conteúdo |
| --- | --- | --- |
| (raiz) | Visão geral | Stats, feed de atividade (humano ou IA), badge de sincronização, tarefas, aprovações pendentes |
| `/workspaces` | Workspaces | Um por participante (humano ou agente), estados e branches |
| `/git` | Git | Commits, branches, remoto oficial (GitHub), tabela de sincronização, CI/deploy como leitura |
| `/tasks` | Tarefas | Quadro com responsável humano ou "humano + IA", prazo, branch, arquivos |
| `/reviews` | Revisões | PRs do GitHub com checks e aprovação conforme o papel |
| `/approvals` | Aprovações | Fila de operações pendentes (push de IA etc.) com aprovar/negar |
| `/team` | Equipe | Membros, papéis (owner/admin/developer/reviewer/viewer), matriz de permissões, convites |
| `/integrations` | Integrações IA | Matriz de capacidades por provedor, Laboratório, tabela 7.7 (o que uma IA de chat precisa), links de acesso, sessões de agentes, copiar e colar (7.5) |
| `/memory` | Memória técnica | Decisões, convenções, problemas, auditorias, próximos passos, com busca e filtros |
| `/activity` | Atividade | Auditoria filtrável por ator, ação e período |
| `/settings` | Configurações do projeto | Políticas humano × IA, remotos, segredos, branches protegidas |

### 4.4 A IDE — tela central (`/workspaces/[id]`, tela cheia, fora do shell)

- **Topbar**: projeto, workspace, branch, presença de humanos e IAs, conexão, botões Salvar / Commit / Push separados, cada um com confirmação e checagem de permissão.
- **ActivityBar**: Explorer, Busca, Git, Tarefas, Agentes, Memória.
- **Painel lateral**: árvore de arquivos (criar/renomear/excluir, indicador de alterações), busca, mudanças Git.
- **Editor**: abas, Monaco, indicador de não salvo, Ctrl+S, autosave opcional, diff, aviso de arquivo alterado por outro ator (concorrência por hash).
- **Painel inferior**: terminais (múltiplas sessões, xterm simulado), problemas, saída.
- **Painel direito**: tarefa atual, Painel de Agentes (atividade ao vivo e revogação), memória do projeto.
- **StatusBar**: branch, sincronização, não salvos, erros, limites do workspace.
- **Paleta de comandos** (Ctrl+K): abrir arquivo, comandos Git, navegação. Painéis redimensionáveis (react-resizable-panels).

### 4.5 Modo agente (porta visual — seção 7.2 do plano)

HTML simples e semântico para IAs que navegam: `/agent` (guia), `/agent/guide` (mesma guia, URL do plano), `/agent/files` (lista de links), `/agent/raw/[...path]` (texto puro), `/agent/files/edit/[...path]` (textarea + Salvar com baseHash), `/agent/terminal` (input + Executar + `<pre>`). Sem hover, arrastar ou atalhos; estados descritos em texto.

---

## 5. Estrutura de pastas (real)

```
privatedev/
├── AGENTS.md  CONTEXT.md  README.md  CLAUDE.md  agents.md  contexto.md
├── docs/                  # product/, decisions/ (ADRs), design/
└── src/
    ├── app/
    │   ├── (public)/      # landing, login, register, invitations, a/[token]
    │   ├── (app)/         # shell de gestão: dashboard, settings, projects/...
    │   ├── workspaces/[id]/  # IDE em tela cheia
    │   └── agent/         # modo agente (guia, files, raw, edit, terminal)
    ├── features/<domínio>/  # components/ + api/ (+ store/ na IDE)
    │   # landing, auth, projects, workspaces, workspace (IDE), git, tasks,
    │   # reviews, approvals, team, integrations, memory, activity,
    │   # settings, agent-mode
    ├── components/
    │   ├── ui/            # primitivos (button, input, dialog, table, select…)
    │   ├── layout/        # app-shell, topbar, sidebar, page-header…
    │   ├── common/        # actor-chip, stat-card, sync-badge
    │   ├── feedback/      # empty-state, error-state, list-skeleton, confirm-dialog
    │   └── providers/     # app-providers (tema, toasts, TanStack Query)
    ├── shared/            # types/ (core, domain), utils/, permissions/, constants
    ├── mocks/             # seeds YouLinkUp: actors, projects, members, files,
    │                      # git, tasks, reviews, approvals, workspaces,
    │                      # integrations, memory, activity, settings, orgs
    └── styles/            # globals.css com os tokens
```

Regra: `app/` (rotas) só compõe componentes; hooks de `features/*/api/` concentram o acesso a dados.

---

## 6. Modelo de dados (principais tipos, em `src/shared/types/`)

- `Project` — id, nome, descrição, organização, remoto oficial (GitHub), membros, branch padrão.
- `Member` — nome, avatar, papel (`owner | admin | developer | reviewer | viewer`), ferramenta de IA preferida.
- `Task` — título, status, responsável (`Assignee`: humano ou humano + provedor), prazo, branch, arquivos, comentários.
- `FileNode` / `FileRecord` — árvore e conteúdo em memória com `baseHash` para concorrência.
- `GitSyncSnapshot` — `SyncStatus` (`synced | ahead | behind | divergent | conflict`), commits, branches, CI/deploy.
- `AiProvider` — portas disponíveis, capacidades com status (`untested | validated | partial | unsupported`), última validação.
- `AccessLink` — modo (`visual | readonly | mcp`), escopos, expiração, usos, revogação; só o hash é persistido (no backend real).
- `AgentSession` — origem (link, MCP, local), provedor, delegado por, última atividade.
- `Approval` — solicitante (IA), operação, resumo, status, expiração.
- `MemoryEntry` — tipo (decisão, convenção, problema, auditoria, teste, próxima etapa), autor, tags.
- `ActivityItem` — auditoria com ator completo ("ChatGPT via MCP, delegado por Emanuel").

---

## 7. Fluxos que a UI conta (storytelling — equipe YouLinkUp)

1. **Manual (Pilar 1):** Emanuel abre o projeto → edita → salva → terminal → commit → push → GitHub. Nenhum passo exige IA.
2. **Assistido (Pilar 2):** Emanuel gera link de acesso → envia ao ChatGPT/Claude/Gemini com uma tarefa → a IA usa a melhor porta (MCP, visual, leitura + patch) → analisa, edita, testa, commita → push com aprovação humana → relatório na memória. Cada etapa aparece no feed de atividade.
3. **Colaborativo (Pilar 3):** equipe híbrida (Emanuel + ChatGPT na arquitetura, Ana + Claude no frontend, Rafael + Gemini nos testes, Bruno + DeepSeek na auditoria) — workspaces e branches individuais, revisão antes do merge.

Ordem de entrega da Fase 5 (nota do plano): primeiro o modo leitura por link (7.8), depois modo agente com escrita, copiar e colar e aprovação de push — todas representadas nesta UI.

---

## 8. Estados de UI obrigatórios

- **Empty states** em toda lista (com ação: "Criar projeto", "Convidar colaborador").
- **Loading** com skeletons (nunca tela branca).
- **Estados de erro** com tentar novamente.
- **Confirmação** para operações sensíveis: commit, push, excluir arquivo/branch, aprovar merge, revogar acesso.
- **Permissão negada** visual (controle desabilitado com explicação/tooltip).
- **Ator padronizado**: humano ou IA, sempre com o provedor (ActorChip).

---

## 9. Fora de escopo desta fase (não implementar)

- Backend (`src/server/**`), APIs, banco de dados, autenticação real.
- Execução real de terminal (WebSocket, contêineres Docker), runtime isolado.
- Servidor MCP real e conectores.
- Push real para o GitHub (broker de credenciais) e CI/CD executado pela plataforma.
- Edição colaborativa em tempo real (CRDT) e IDE no celular.

O frontend desta fase deixa **tudo pronto para plugar**: hooks por domínio no formato do contrato futuro, tipos compartilhados, componentes com props de dados reais.
