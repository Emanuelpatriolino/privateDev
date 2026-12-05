# PrivateDev — Plano Final da Plataforma

Plano consolidado: produto, arquitetura, backend, frontend, segurança e execução · 04 de dezembro de 2026 · Status: proposta para aprovação, sem implementação iniciada

## 1. Resumo executivo

A PrivateDev é um ambiente privado de desenvolvimento colaborativo em que pessoas e IAs trabalham no mesmo projeto, cada uma com suas próprias contas e ferramentas. É o lugar onde o trabalho acontece: editor, terminal, workspaces, tarefas e memória técnica. O GitHub continua sendo o repositório oficial, e CI/CD e deploy continuam fora da plataforma.

Este documento une as duas propostas de frontend recebidas e as estende para a plataforma inteira. O que o plano final acrescenta:

- **Backend dentro do Next.js, desenhado para sair dele.** Todo código de servidor vive em `src/server/**`, protegido por `server-only`, em três camadas (`core`, `infra`, `adapters`). A API é um app Hono montado no Next. Migrar para um Node próprio vira mover uma pasta.
- **Um único núcleo de operações.** Interface web, link visual, MCP e agente local chamam os mesmos casos de uso, com as mesmas permissões e a mesma auditoria.
- **Segurança como arquitetura.** Credenciais Git que nunca entram no workspace, aprovação humana para ações sensíveis, isolamento por contêiner e links de acesso revogáveis.
- **Riscos validados antes do investimento grande.** A Fase 0 inclui três spikes: modo visual com IAs reais, runtime isolado com terminal e push com credenciais seguras.
- **Fallback universal.** Para IAs sem MCP e sem navegação, o pacote de contexto com importação de patch funciona com qualquer modelo.
- **Decisões fechadas.** Identidade visual, tema, mobile, chat próprio, landing e ordem das fases, que as duas propostas deixaram em aberto, têm resposta recomendada na seção 4.

Os dois planos recebidos cobrem só o frontend e deixam backend, segurança e acesso das IAs para depois, que é justamente onde estão os maiores riscos do produto.

## 2. Entendimento do produto

### 2.1 Princípios que orientam toda decisão

1. **Manual primeiro.** IDE, terminal, Git e tarefas funcionam sem nenhuma IA.
2. **A IA é colaboradora, nunca dependência.** Nenhuma IA recebe privilégio acima da pessoa que a autorizou.
3. **Cada pessoa usa a própria conta**, gratuita ou paga, de qualquer provedor. Nenhuma API paga é obrigatória e não há compartilhamento de credenciais.
4. **Salvar ≠ Commit ≠ Push ≠ Merge ≠ Deploy.** Cada etapa tem controle, permissão e registro próprios.
5. **O GitHub é o repositório oficial.** A PrivateDev é o ambiente de trabalho e envia (push) para lá.
6. **O conhecimento pertence ao projeto**, não à conversa de uma IA.
7. **Capacidades de provedores são validadas, nunca presumidas.** Abrir uma página não significa conseguir autenticar, clicar e salvar.
8. **Um núcleo, várias portas.** Todas as formas de acesso usam as mesmas regras.

### 2.2 As cinco portas de acesso

| Porta | Como funciona | Depende de | Observação |
| --- | --- | --- | --- |
| Manual | A pessoa usa a IDE no navegador | Nada | Sempre disponível |
| Visual | IA com navegação abre o link autorizado e opera a interface (modo agente) | Navegação e interação do provedor e do plano | Validar por provedor (spike S1) |
| MCP / conector | IA usa ferramentas estruturadas do servidor MCP da PrivateDev | Suporte a conector personalizado no plano | Opcional; não prometer em planos gratuitos |
| Agente local | CLI na máquina do desenvolvedor conecta ferramentas locais ao projeto | Instalação local | Complementar |
| Copiar e colar | O pacote de contexto sai da PrivateDev e o patch da IA entra | Nada; funciona com qualquer IA | Porta nova deste plano |

A quinta porta é um acréscimo deste plano. Ela garante que nenhuma IA fique de fora por limitação de plano e dá um caminho de uso imediato enquanto as outras portas são validadas.

### 2.3 Operações separadas

| Operação | Onde acontece | Quem pode (padrão) | Controle |
| --- | --- | --- | --- |
| Salvar | Arquivos do workspace | Humano e IA | Concorrência por hash e registro |
| Commit | Git local do workspace | Humano e IA | Autoria identificada |
| Push | Workspace para o GitHub | Humano com confirmação; IA com aprovação | Broker de credenciais e política por branch |
| Merge | GitHub (pull request) | Revisor ou Owner | Branch protegida; nunca pela IA |
| Deploy | CI/CD externo (Actions, Vercel) | Pipeline do projeto | A PrivateDev só observa o status |

### 2.4 Fluxo ponta a ponta com uma IA

1. Emanuel abre ou importa o projeto (repositório GitHub, zip ou vazio).
2. A PrivateDev cria o workspace: clone, branch, contêiner e terminal.
3. Emanuel cria uma tarefa e a atribui a “ChatGPT (Emanuel)” ou a outro provedor.
4. Gera um link de acesso com escopo, prazo e modo. Por padrão, o link aponta para um workspace de agente com branch própria.
5. Cola o link e a tarefa no chat da IA.
6. A IA usa a melhor porta disponível: MCP, depois interface visual, depois copiar e colar. Se nenhuma funcionar, orienta o usuário e não finge ter executado.
7. A IA lê o contexto, analisa os arquivos e implementa.
8. Salva, roda os testes no terminal e corrige.
9. Faz commit com autoria identificada (pessoa e provedor).
10. Pede push. A política exige aprovação, e Emanuel aprova no painel ou pelo celular.
11. O GitHub recebe a branch, as Actions rodam e a Vercel faz o deploy conforme o pipeline. A PrivateDev mostra os status.
12. A IA registra relatório e decisões na memória técnica, e a tarefa vai para revisão.

## 3. Avaliação dos dois planos recebidos

| Tema | Plano A (AGENTS, CONTEXT, README, features) | Plano B (contexto, agents, proposta, mocks) | Plano final |
| --- | --- | --- | --- |
| Escopo | Só frontend | Só frontend, dados mockados | Plataforma inteira, em fatias verticais |
| Rotas | Planas (`/members`, `/tasks`) | Por projeto (`/projetos/[id]/...`) | Por projeto (B), identificadores em inglês, interface em pt-BR |
| Estrutura | `features/` por domínio, `docs/` e ADRs | `components/` por domínio e `mocks/` | `features/`, `docs/` e ADRs (A), com os domínios de B (git, ai, memory) |
| Dados | TanStack Query, Zod e Zustand | Zustand e mocks tipados | Dados reais pela API desde o início; seeds no lugar de mocks |
| Regras de código | 300 linhas, sem any, sem ts-ignore | 300 linhas, sem any | União das duas, imposta por ESLint e CI |
| Documentação | AGENTS, CONTEXT, README, docs/ | contexto, agents, proposta | AGENTS, CONTEXT, README, docs/ e ADRs |
| Estados de UI | Mencionados | Detalhados: vazio, carregando, erro, confirmação, permissão | B, como critério de aceite |
| Modelo de dados | Ausente | Tipos de domínio | B, ampliado (seção 9) |
| Terminal | xterm exibe, não executa; exige serviço isolado | Simulado | Runtime isolado real, com Fake para desenvolver a UI |
| Fases | Fundação e contratos antes do Monaco | 9 fases, IDE na fase 5 | Contratos primeiro (A), spikes de risco na Fase 0 |
| Pontos em aberto | 4 perguntas | 4 aprovações | Fechados na seção 4 |
| Mobile | Gestão e acompanhamento | Não tratado | Gestão, tarefas e aprovações |

O que nenhum dos dois resolve: como uma IA acessa o projeto com segurança, como o Git autentica sem expor credenciais, como o terminal executa código de terceiros e como migrar o backend no futuro. Esses pontos entram nas seções 5 a 10.

## 4. Decisões fechadas

| Tema | Decisão | Motivo |
| --- | --- | --- |
| Framework | Next.js (App Router), React e TypeScript strict; versão estável atual fixada no lockfile | Pedido do projeto; um só deploy no MVP |
| Backend | `src/server/**` com `server-only`, dividido em `core`, `infra` e `adapters` | Migrar para Node próprio é mover pasta |
| API HTTP | Hono montado em `app/api/[[...route]]/route.ts`, contratos Zod em `shared/contracts` | Usa Request e Response padrão; roda igual no Next e em Node; tipos ponta a ponta |
| Tempo real | `server.ts` customizado: Next e `ws` no mesmo servidor; SSE como fallback | Route Handlers não hospedam WebSocket |
| Hospedagem | VPS ou servidor próprio com Docker, não serverless | Terminais, contêineres e Git pedem processos longos |
| Banco | PostgreSQL com Prisma, repositórios atrás de portas | Decisão da conversa; ORM trocável |
| Jobs | pg-boss (fila em Postgres) | Evita Redis no MVP |
| Autenticação | Better Auth: e-mail e senha, GitHub OAuth, organizações, chaves de API e OAuth para MCP; validar plugins e versão na Fase 0 | Independente de framework, facilita a migração |
| Execução | Docker rootless por workspace atrás de `WorkspaceRuntime` (Docker, Local, Fake) | Isolamento real e UI desenvolvível sem Docker |
| Git | Binário `git` no workspace; GitHub App como integração principal | Compatível com tudo; credenciais de curta duração |
| Terminal | xterm.js, WebSocket e `docker exec` com TTY | xterm só exibe; a execução é do runtime |
| Editor | Monaco para humanos; modo agente com HTML simples para IAs | Monaco é difícil para agentes de navegação |
| Estado no cliente | TanStack Query para dados do servidor; Zustand só para estado de UI da IDE | Sem duplicar estado derivável |
| UI | Tailwind, Radix com padrão shadcn, Lucide, react-resizable-panels, cmdk, React Hook Form, Zod e next-intl | Cada dependência relevante exige ADR |
| Identidade visual | Híbrida: estrutura de VS Code com identidade própria | Familiar sem parecer cópia |
| Tema | Escuro por padrão; claro e seguir o sistema disponíveis | IDE costuma ser usada em escuro; opção para todos |
| Mobile | Gestão, tarefas, aprovações, atividade e leitura de diffs; sem IDE | IDE completa no celular não compensa |
| Chat de IA próprio | Não. Há Painel de Agentes (atividade e controle), não chat | A IA trabalha no chat que a pessoa já usa |
| Forgejo | Fora do MVP; entra como adaptador Git futuro | O GitHub é o oficial |
| Memória | Postgres com busca textual; embeddings opcionais | Não exigir API paga |
| Landing | Versão simples na Fase 2, final na Fase 10 | Entrada pública cedo, sem atrasar o núcleo |

## 5. Arquitetura

### 5.1 Visão geral

```
 Navegador       IA por link      IA por MCP       Agente local
 (humano)       (modo agente)     (conector)          (CLI)
    │                │                │                 │
    ▼                ▼                ▼                 ▼
┌─────────────────────────────────────────────────────────┐
│ ADAPTADORES  src/server/adapters                        │
│ Next RSC · API Hono /api/v1 · MCP /mcp · WS /ws · hooks │
└────────────────────────────┬────────────────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────┐
│ NÚCLEO DE OPERAÇÕES  src/server/core  (TypeScript puro) │
│ autorizar → validar → aprovar → executar → auditar      │
└───┬───────────┬──────────────┬───────────────┬──────────┘
    ▼           ▼              ▼               ▼
 Postgres    Runtime        GitProvider    Segredos e fila
 (Prisma)   (Docker,        (GitHub App,   (AES-GCM,
            Local, Fake)     git CLI)       pg-boss)
```

### 5.2 Camadas e regras de dependência

| Camada | Pasta | Responsabilidade | Pode importar | Nunca importa |
| --- | --- | --- | --- | --- |
| Rotas e UI | `src/app`, `src/features`, `src/components` | Telas, composição, hooks | `shared` e o cliente da API | `server/**`, Prisma, Docker |
| Contratos | `src/shared` | Schemas Zod, tipos, permissões, constantes | Nada do projeto | `server`, `react` |
| Adaptadores | `src/server/adapters` | HTTP (Hono), MCP, WebSocket, webhooks, ponte com Next | `core`, `shared` | Regra de negócio própria |
| Núcleo | `src/server/core` | Entidades, políticas, casos de uso, portas | `shared` | `next/*`, `react`, Prisma, Docker |
| Infraestrutura | `src/server/infra` | Prisma, runtime Docker, git, GitHub, criptografia, fila | Portas do `core`, `shared` | `adapters`, `next/*` |

Tudo em `infra` e `adapters` importa `server-only`, então um import acidental no cliente quebra o build. O `core` é TypeScript puro e roda em testes Node sem subir o Next. As fronteiras são verificadas por lint (seção 13).

### 5.3 Como o backend vive dentro do Next.js

- **API:** `app/api/[[...route]]/route.ts` monta o app Hono com `handle` de `hono/vercel`. A API é versionada em `/api/v1`.
- **Leituras em Server Components:** passam por `server/queries`, que chama casos de uso. Nunca Prisma direto na página.
- **Server Actions:** só como adaptadores finos de formulários. Nada que MCP ou agentes também precisem fica exclusivo de uma Action.
- **`server.ts` na raiz:** sobe o Next e anexa o WebSocket (`ws`) ao mesmo servidor HTTP, em `/ws`, para terminal e eventos. Route Handlers não hospedam WebSocket. A consequência é hospedar em servidor próprio com Docker, o que é coerente com o produto.
- **Jobs:** reaper de workspaces ociosos, sincronização de status e processamento de webhooks rodam no mesmo processo via pg-boss e podem virar worker separado depois.
- **Configuração:** variáveis de ambiente validadas por Zod no boot (`server/config/env.ts`). Se faltar algo, o processo não sobe.

### 5.4 Núcleo de operações

Todo caso de uso segue o mesmo pipeline: **identificar o ator → autorizar (papel ∩ escopo do link ∩ política do projeto) → validar a entrada (Zod) → pedir aprovação, se exigida → executar → auditar → emitir evento em tempo real.** Exemplo ilustrativo:

```ts
// src/server/core/files/use-cases/write-file.ts
export const writeFile = defineUseCase({
  name: 'files.write',
  permission: 'fs:write',
  input: writeFileInput, // schema Zod em shared/contracts
  async run(ctx, input) {
    const ws = await ctx.workspaces.requireAccess(ctx.actor, input.workspaceId);
    await ctx.runtime.writeFile(ws, input.path, input.content, input.baseHash);
    await ctx.audit.record(ctx.actor, 'file.saved', { path: input.path });
  },
});
```

A IDE, o modo agente, o MCP e o agente local registram a mesma função. Ninguém reimplementa regra de negócio em rota, componente ou ferramenta MCP.

### 5.5 Caminho de migração para Node próprio

1. `core` e `infra` nunca importam `next/*` (lint). O Next só aparece em `app/` e `adapters/next`.
2. A API é uma função `createApi()` que devolve um app Hono. O Next apenas a monta.
3. `server.ts` já separa HTTP e WebSocket. Extrair `apps/api/main.ts` é trocar `handle` por `serve` de `@hono/node-server` e anexar o mesmo gateway WS.
4. O frontend lê `NEXT_PUBLIC_API_URL`. Cookies passam a usar domínio compartilhado e CORS restrito.
5. Páginas que chamam `server/queries` passam a consumir a API (ou importam o pacote compartilhado).
6. Opcional: transformar em monorepo (`apps/web`, `apps/api`, `apps/agent-cli`, `packages/core`, `packages/shared`).

Se as regras de camada forem respeitadas, a migração é questão de dias. Gatilhos para migrar: carga de terminais pedindo escala independente, equipe maior ou necessidade de hospedar o frontend em outro lugar.

## 6. Identidade, permissões e política

### 6.1 Atores

- **Humano:** sessão por cookie httpOnly.
- **Agente:** IA que age por delegação de um humano (link de acesso, concessão MCP ou agente local). Carrega provedor, porta e quem delegou.
- **Sistema:** jobs e webhooks.

Permissão efetiva do agente = papel de quem delegou ∩ escopos da concessão ∩ política do workspace. Nunca mais do que isso. Toda ação é auditada com o ator completo, por exemplo “ChatGPT via MCP, delegado por Emanuel”.

### 6.2 Papéis e permissões

| Permissão | Owner | Admin | Developer | Reviewer | Viewer |
| --- | --- | --- | --- | --- | --- |
| Ler projeto, arquivos e atividade | ✓ | ✓ | ✓ | ✓ | ✓ |
| Criar workspace e editar arquivos | ✓ | ✓ | ✓ | — | — |
| Terminal, commit e branches | ✓ | ✓ | ✓ | — | — |
| Push de branch não protegida | ✓ | ✓ | ✓ | — | — |
| Criar link de acesso ao próprio workspace | ✓ | ✓ | ✓ | — | — |
| Comentar e aprovar revisões | ✓ | ✓ | ✓ | ✓ | — |
| Merge e branches protegidas | ✓ | ✓ | — | — | — |
| Gerir membros, papéis e integrações | ✓ | ✓ | — | — | — |
| Remotos, credenciais e políticas | ✓ | ✓ | — | — | — |
| Excluir ou transferir projeto | ✓ | — | — | — | — |

### 6.3 Política por operação: humano e IA

Cada operação tem um nível: permitir, pedir aprovação ou negar. O projeto pode endurecer os padrões; as linhas marcadas como fixas não podem ser afrouxadas.

| Operação | Humano | IA (padrão) | Observação |
| --- | --- | --- | --- |
| Ler árvore, arquivos e busca | Permitir | Permitir |  |
| Escrever em workspace de agente | Permitir | Permitir | Sempre com `baseHash` |
| Escrever no workspace do dono | Permitir | Pedir |  |
| Executar comandos | Permitir | Permitir, em sandbox | Pedir se precisar de rede fora da allowlist |
| Commit local | Permitir | Permitir | Autoria identificada |
| Push de branch própria | Permitir, com confirmação | Pedir | Via broker de credenciais |
| Push em branch protegida | Negar | Negar | Fixa; o GitHub também protege |
| Criar pull request | Permitir | Permitir |  |
| Aprovar ou mesclar PR | Conforme o papel | Negar | Fixa |
| Membros, credenciais e links | Conforme o papel | Negar | Fixa |
| Deploy | Fora da plataforma | Fora da plataforma | Só observado |

### 6.4 Aprovações humanas

Quando a política manda pedir, a operação fica pendente com um resumo legível: o que, onde, quem, de qual tarefa. O humano aprova ou nega no painel, por notificação ou pelo celular. Aprovações expiram. Um `git push` feito no terminal fica bloqueado no credential helper até a decisão (seção 8.4). Cada projeto tem um botão de emergência, “Revogar todos os acessos de IA”.

## 7. Como as IAs entram

### 7.1 Link de acesso

- Formato `https://<host>/a/<token>`. O token tem 256 bits aleatórios, prefixo `pdl_` e é guardado apenas como hash.
- Atributos: workspace, modo (visual, somente leitura ou MCP), escopos, expiração (padrão 24 h, máximo 7 dias), limite de usos opcional, criador e revogação.
- Ao abrir, o link é trocado por uma sessão de agente curta (cookie httpOnly, 60 minutos, renovável) e a URL passa a ser uma versão sem token. As páginas usam `Referrer-Policy: no-referrer` e `noindex`, e o token é mascarado nos logs.
- Variante sem cookie, só leitura e com TTL curto, para navegadores de IA que não mantêm sessão. O spike S1 mostra se ela é necessária.
- O dono vê as sessões ativas e a atividade ao vivo, e revoga com um clique. A PrivateDev nunca pede que alguém cole senha, cookie ou token pessoal em um chat.
- Por padrão o link aponta para um **workspace de agente** com branch própria. Acesso ao workspace pessoal do dono é uma opção explícita e fica sujeito à política “pedir”.

### 7.2 Modo agente (porta visual)

Monaco e xterm renderizam de forma virtualizada, o que atrapalha agentes que navegam pelo DOM. Por isso o modo agente é um conjunto de rotas `/agent/...` separado da IDE, com HTML simples e semântico:

- Árvore de arquivos como lista de links, com visão `raw` em texto puro.
- Edição em `<textarea>` com botão “Salvar” rotulado, que envia o `baseHash`.
- Terminal com `<input>`, botão “Executar” e saída em `<pre>`, sem canvas.
- Nada que dependa de hover, arrastar ou atalhos. Estados descritos em texto (“Salvo às 14:02”, “Comando terminou com código 0”).
- Uma página `/agent/guide` que explica à IA o que ela pode fazer e quais são os limites.

É a mesma API e os mesmos casos de uso da IDE, só com outra casca. Pessoas que usam leitor de tela também se beneficiam.

### 7.3 MCP

Servidor MCP em `/mcp` (Streamable HTTP), com o SDK TypeScript oficial, rodando no mesmo servidor. A autenticação segue a especificação de autorização do MCP (OAuth): o usuário dá consentimento e escolhe projeto, workspace e escopos. O bearer do link é a alternativa para clientes que aceitam cabeçalhos. As ferramentas mapeiam 1:1 casos de uso:

- Leitura: `list_projects`, `get_project_context`, `list_files`, `read_file`, `search_code`, `git_status`, `git_diff`, `list_tasks`
- Escrita: `create_file`, `write_file`, `delete_file`, `apply_patch`
- Execução: `run_command`, `run_tests`
- Git: `create_branch`, `commit_changes`, `push_changes` (sujeito à política), `create_pull_request`
- Fluxo: `update_task_status`, `add_memory_entry`, `report_progress`, `request_approval`

Cuidados: anotações de ferramenta (somente leitura, destrutiva); conteúdo de arquivos devolvido como dado não confiável, como defesa contra prompt injection; saídas truncadas com paginação; versão da especificação MCP fixada e revalidada na implementação, porque o protocolo evolui. Planos que não aceitam conector personalizado usam as outras portas.

### 7.4 Agente local

CLI em Node (`privatedev-agent`), com login por device code e conexão apenas de saída, sem portas abertas. Trabalha sobre uma cópia local sincronizada por Git, e não por sincronização de arquivos soltos. Expõe a ferramentas como Claude Code ou Codex um servidor MCP local (stdio) que fala com tarefas, memória e contexto da PrivateDev. A execução remota de comandos na máquina do desenvolvedor vem desligada e, se ativada, tem escopo por pasta. Entra na Fase 9.

### 7.5 Copiar e colar

- **Pacote de contexto:** Markdown ou zip com a tarefa, a memória relevante, as convenções (AGENTS.md) e os arquivos escolhidos.
- **Importar patch:** o usuário cola o diff produzido pela IA. A plataforma valida (`git apply --check`), mostra o diff, aplica no workspace de agente e faz o commit atribuído a “ChatGPT via Emanuel”. Funciona com qualquer IA, até as sem navegação.

### 7.6 Registro de capacidades e Laboratório de compatibilidade

Cada combinação de provedor, plano e porta tem capacidades (`web_access`, `authenticated_access`, `read_files`, `write_files`, `run_commands`, `commit_changes`, `mcp_remote`, `custom_connector`, `local_agent`) com status: não testado, validado, parcial, não suportado ou bloqueado pelos termos. Cada registro guarda a data da última validação, a evidência e o link dos termos de uso.

O **Laboratório** gera uma tarefa-canário: abrir o link, ler um arquivo, editar, salvar, executar `echo` e fazer commit. O servidor observa os eventos reais e preenche a matriz sozinho, e a verificação pode ser repetida periodicamente, já que provedores mudam. A PrivateDev não usa cookies pessoais, não contorna limites e respeita os termos de cada provedor.

### 7.7 O que uma IA de chat precisa para editar o projeto

Para editar de verdade, uma IA de chat depende de uma destas portas, da mais confiável para a menos confiável. Os requisitos descrevem o caso do Claude no claude.ai e precisam ser revalidados por provedor e plano no spike S1.

| # | Porta | O que a IA ganha | Depende de | Validação |
| --- | --- | --- | --- | --- |
| 1 | Conector MCP da PrivateDev | Ferramentas como `read_file`, `write_file` e `commit_changes`; edição direta pelo chat, com o push passando por aprovação | O plano aceitar conector personalizado; o usuário confere nas configurações do provedor | A validar |
| 2 | API HTTP com token | Chamadas autenticadas feitas pelo ambiente de execução do chat | A PrivateDev expor uma API REST e o domínio ser liberado na rede desse ambiente, que só alcança uma lista curta de domínios; o plano precisa permitir | Hipótese, não testada |
| 3 | Agente de navegador | Clicar e digitar na interface, por extensões como o Claude in Chrome; o modo agente simples (textarea, botão Salvar, terminal com input) tem chance de funcionar | Extensão ou navegador de agente instalado | A testar no spike S1 |
| 4 | Copiar e colar | A IA recebe o arquivo ou o pacote de contexto e devolve um patch, que a PrivateDev aplica | Nada | Disponível sem validação |

### 7.8 Modo leitura por link

A leitura por link é a porta mais simples de construir e a primeira entrega da Fase 5. Uma IA de chat com acesso a páginas web lê o projeto, aponta o erro (arquivo, linha e motivo) e escreve a correção como diff, que o usuário aplica pela importação de patch (seção 7.5). Não edita nada. Para funcionar, a PrivateDev precisa cumprir cinco condições:

1. **Texto simples, sem depender de JavaScript.** A visão `raw` do arquivo funciona. O Monaco não, porque o código só aparece depois que o JavaScript roda.
2. **Sem login.** A IA de chat não entra em uma conta nem mantém cookie de sessão. O acesso vai no próprio link, com token na URL, somente leitura e validade curta: é a variante sem cookie da seção 7.1.
3. **Alcançável pela internet pública.** Um servidor só em rede privada ou em localhost não é acessível.
4. **Páginas navegáveis por links.** A IA só abre endereços informados pelo usuário ou presentes em uma página que já abriu. A página inicial do link lista os arquivos como links comuns, para ela percorrer o projeto sozinha. Sem isso, o usuário precisa colar um link por arquivo.
5. **Páginas pequenas.** Arquivos grandes têm paginação ou vêm em um pacote de contexto já filtrado (seção 7.5), para a IA não perder partes.

O token na URL pode vazar por histórico do navegador e logs. Por isso o link é somente leitura, expira rápido e pode ser revogado. Nada disso foi testado contra uma PrivateDev real, e o spike S1 é quem confirma.

## 8. Workspaces, runtime, terminal e Git

### 8.1 Workspace

- Um projeto tem vários workspaces, um por participante (humano ou agente). Estados: `provisioning`, `running`, `idle`, `archived`.
- Cada workspace tem clone Git, branch própria, volume persistente, contêiner, política e cotas.
- Branches: `ws/<pessoa>-<slug>` para humanos e `agent/<provedor>-<pessoa>-<slug>` para agentes. O humano revisa o diff do agente e incorpora por merge, cherry-pick ou PR.
- Concorrência: toda escrita envia `baseHash`. Divergência devolve 409 com o diff, e a IDE mostra “arquivo alterado por \\u003cator\u003e”. Edição colaborativa em tempo real (CRDT) fica fora do escopo inicial.
- Um reaper suspende workspaces ociosos; o volume permanece.

### 8.2 Runtime

A porta `WorkspaceRuntime` define: `provision`, `start`, `stop`, `destroy`, `exec`, `readFile`, `writeFile`, `listTree`, `search` e `stat`.

| Implementação | Uso | Notas |
| --- | --- | --- |
| `DockerRuntime` | Produção | Docker rootless, usuário não-root, `cap-drop=ALL`, `no-new-privileges`, seccomp padrão, limites de CPU, memória, processos e disco, rede com saída restrita por allowlist (GitHub e registries de pacotes), sem `docker.sock` dentro do contêiner |
| `LocalRuntime` | Só desenvolvimento em localhost | Recusa subir em produção |
| `FakeRuntime` | Testes e desenvolvimento da UI | Sistema de arquivos em memória |

As operações de arquivo rodam dentro do contêiner, por um helper. O host nunca lê o volume com um caminho vindo do usuário, por causa de ataques de symlink. Endurecimento futuro: gVisor, Sysbox ou microVMs. Imagens base por stack, com suporte a `devcontainer.json` depois.

### 8.3 Terminal

xterm.js conversa por WebSocket (`/ws/terminal/:id`) com o gateway, que abre `docker exec` com TTY. A autenticação usa cookie ou sessão de agente, com checagem de Origin. Há várias sessões, redimensionamento, encerramento de processo e buffer circular no servidor para reconexão.

Para agentes e MCP existe também execução não interativa: um comando com timeout e limites que devolve código de saída e saídas truncadas. Auditoria: para humanos, início e fim de sessão; para atores IA, cada comando enviado.

### 8.4 Git e GitHub

- **Git:** binário `git` dentro do workspace, com clone no provisionamento.
- **Autoria:** o autor é a pessoa. Commits de IA levam o trailer `Co-authored-by` com o provedor e a nota “via PrivateDev”.
- **Broker de credenciais:** um GitHub App instalado no repositório. A plataforma emite um token de instalação de curta duração (1 h), restrito ao repositório. Um `git credential helper` dentro do workspace pede o token a cada push. A plataforma checa a política (ator, branch, aprovação) e só então entrega. O token nunca fica em arquivo, variável de ambiente ou log. Alternativa: PAT de escopo mínimo, cifrado com AES-256-GCM. Evolução: proxy Git que valida cada push antes de repassar ao GitHub.
- **Proteção dupla:** branch protection no GitHub continua obrigatória.
- **Estado de sincronização:** `fetch` e `rev-list --left-right --count` dão sincronizado, à frente, atrás ou divergente. Conflito aparece quando há merge ou rebase em andamento. Ações: pull (ff-only por padrão), rebase, push, criar PR e abrir no GitHub.
- **Webhooks** (`/api/webhooks/github`, com HMAC e idempotência): push, PR, checks e deployment status. A tela Git mostra CI e deploys (Actions, Vercel) como leitura.
- **Porta `GitProvider`:** GitHub primeiro, depois GitLab, Bitbucket e Forgejo.
- **Otimização futura:** espelho bare por projeto para acelerar clones.

### 8.5 Importação

Três caminhos: repositório do GitHub (seletor da instalação do App), zip (limites de tamanho, proteção contra zip-slip, zip bomb e symlinks) ou template vazio. Um projeto sem remoto roda `git init` e pode ser publicado no GitHub depois.

### 8.6 Preview de portas (pós-MVP)

O servidor de desenvolvimento do workspace é exposto em um subdomínio por workspace, atrás de proxy autenticado e em origem separada, sem acesso aos cookies da aplicação.

## 9. Modelo de dados

| Entidade | Campos essenciais | Observações |
| --- | --- | --- |
| User, Account, Session | e-mail, nome, vínculo OAuth, sessão | Gerido pelo Better Auth |
| Organization, Membership | nome, slug, papel | Papéis: owner, admin, developer, reviewer, viewer |
| Project | organização, nome, slug, branch padrão | Isolamento por `orgId` em todas as consultas |
| ProjectRemote | provedor, URL, installationId, credencial cifrada | Hosts permitidos por allowlist |
| Invitation | e-mail, papel, hash do token, expiração |  |
| Workspace | projeto, ator dono, tipo (pessoal ou agente), branch, estado, volume, cotas |  |
| TerminalSession | workspace, estado, início, fim |  |
| AccessLink | workspace, modo, escopos, hash, expiração, revogação, criador | Só o hash é guardado |
| AgentSession | origem (link, MCP, local), provedor, delegado por, última atividade |  |
| AiProvider, ProviderCapability | chave e nome; provedor, plano, porta, capacidade, status, validado em, evidência, termos | Alimenta a matriz |
| Task, TaskComment | título, status, responsável (pessoa e/ou provedor), prazo, branch, arquivos, prioridade |  |
| Approval | solicitante, operação, resumo, status, decisor, expiração |  |
| MemoryEntry | tipo, título, corpo, autor, tags, substitui, índice de busca, embedding opcional |  |
| AuditEvent | quando, projeto, ator completo, ação, alvo, metadados, request id | Somente inclusão |
| McpGrant, ApiToken | cliente, usuário, escopos, hash, expiração |  |
| GitSyncSnapshot | workspace, branch, à frente, atrás, estado, verificado em |  |
| WebhookDelivery | provedor, evento, id de entrega, recebido em | Garante idempotência |
| Notification | usuário, tipo, referência, lida em |  |

Invariantes: tudo se liga a organização e projeto, e os repositórios aplicam esse escopo; RLS no Postgres como camada extra se houver multi-tenant; segredos só em colunas cifradas; migrations versionadas; dados de exemplo apenas em `prisma/seed` (projeto YouLinkUp com a equipe do exemplo: Emanuel com ChatGPT, Claude no frontend, Gemini nos testes e DeepSeek na auditoria).

## 10. Segurança

Uma lista de comandos proibidos não é fronteira de segurança. A proteção vem de isolamento, privilégio mínimo e aprovação humana.

| Ameaça | Mitigação |
| --- | --- |
| Código malicioso ou escape de contêiner | Docker rootless, capabilities removidas, seccomp, limites de recursos, sem `docker.sock`, rede restrita; gVisor ou Sysbox no roadmap |
| Vazamento de credenciais Git | Broker de credenciais, tokens de 1 h restritos ao repositório, branch protection no GitHub, segredos fora do ambiente do workspace, redação em logs |
| Prompt injection (um arquivo ou issue instrui a IA) | Conteúdo tratado como dado; escopos mínimos; push com aprovação; merge e credenciais sempre negados; saída de rede restrita; origem do pedido exibida na aprovação |
| Link de acesso vazado | Só hash no banco, expiração curta, escopos, revogação imediata, troca por cookie, sem referrer, rate limit |
| Path traversal e symlink | Operações de arquivo dentro do contêiner, normalização de caminhos, rejeição de `..` |
| SSRF por URL de remoto ou webhook | Allowlist de hosts, bloqueio de IPs privados e de metadados de nuvem |
| CSRF e XSS | SameSite, checagem de Origin, CSP estrita com nonce (incluindo workers do Monaco), saída de terminal e Markdown sanitizadas, preview em origem separada |
| Abuso de recursos (mineração, fork bomb) | Cotas, limite de processos, saída restrita, reaper de ociosos, rate limits |
| Vazamento entre organizações | Escopo obrigatório nos repositórios, testes de isolamento, RLS opcional |
| Repúdio de ações | Auditoria somente inclusão, ator completo, request id |
| Segredos do projeto (variáveis de ambiente) | Cofre cifrado, injeção apenas em processos autorizados, redação de saídas na medida do possível |
| Cadeia de suprimentos | Lockfile, dependências justificadas em ADR, `npm audit` no CI, versões recentes só após carência |
| Perda de dados | Backup diário do Postgres com WAL, snapshots dos volumes, teste de restauração na Fase 10 |

## 11. Frontend

### 11.1 Três experiências

- **Gestão:** organização, projetos, equipe, tarefas, integrações, memória e atividade, dentro de um shell com barra lateral e topbar.
- **IDE:** tela cheia por workspace, fora do shell de gestão.
- **Modo agente:** rotas `/agent/...` simples, descritas na seção 7.2.

### 11.2 Mapa de rotas

| Grupo | Rota | Tela |
| --- | --- | --- |
| Público | `/` | Landing |
| Público | `/login`, `/register` | Entrar e criar conta |
| Público | `/invitations/[token]` | Aceitar convite |
| Público | `/a/[token]` | Entrada por link de acesso |
| Conta | `/dashboard` | Projetos, organizações e atividade recente |
| Conta | `/settings` | Perfil, segurança, sessões e tokens |
| Conta | `/settings/organization` | Dados da organização |
| Projeto | `/projects`, `/projects/new` | Lista, criar e importar |
| Projeto | `/projects/[id]` | Visão geral |
| Projeto | `/projects/[id]/workspaces` | Workspaces por participante |
| Projeto | `/projects/[id]/git` | Git e sincronização |
| Projeto | `/projects/[id]/tasks` | Quadro de tarefas |
| Projeto | `/projects/[id]/reviews` | PRs e revisões (espelho do GitHub) |
| Projeto | `/projects/[id]/approvals` | Aprovações pendentes |
| Projeto | `/projects/[id]/team` | Membros, papéis e convites |
| Projeto | `/projects/[id]/integrations` | Provedores, links, MCP, agentes e Laboratório |
| Projeto | `/projects/[id]/memory` | Memória técnica |
| Projeto | `/projects/[id]/activity` | Auditoria |
| Projeto | `/projects/[id]/settings` | Remotos, políticas, segredos e branches protegidas |
| IDE | `/workspaces/[id]` | Ambiente de desenvolvimento |
| Agente | `/agent/...` | Modo agente |
| Servidor | `/api/v1/*`, `/mcp`, `/ws`, `/api/webhooks/github` | API, MCP, tempo real e webhooks |

Identificadores de código e rotas em inglês; textos da interface em pt-BR, por catálogo de mensagens.

### 11.3 A IDE

| Região | Conteúdo |
| --- | --- |
| Barra superior | Projeto, workspace, branch, presença de humanos e IAs, estado da conexão e os botões Salvar, Commit e Push, separados, cada um com confirmação e checagem de permissão |
| Barra de atividades | Explorer, Busca, Git, Tarefas, Agentes e Memória |
| Painel lateral | Árvore de arquivos (criar, renomear, excluir, indicador de alterações), busca e mudanças Git |
| Editor | Abas, Monaco, indicador de não salvo, Ctrl+S, autosave opcional, diff lado a lado e aviso de arquivo alterado por outro ator |
| Painel inferior | Terminais com várias sessões, problemas, saída e testes |
| Painel direito | Tarefa atual, Painel de Agentes (atividade ao vivo e botão de revogar) e memória do projeto |
| Barra de status | Branch, sincronização, arquivos não salvos, erros e limites do workspace |
| Paleta de comandos | Ctrl+K: abrir arquivo, comandos Git e navegação |

Os painéis são redimensionáveis, recolhíveis e maximizáveis, e o layout é salvo por usuário. Ctrl+S e Ctrl+K exigem `preventDefault` e testes de atalho em cada navegador suportado.

### 11.4 Telas de gestão

- **Dashboard:** cards de projetos, atividade recente e criação de projeto.
- **Visão geral:** estatísticas, feed de atividade com autor humano ou IA, badge de sincronização com o GitHub, tarefas em andamento e aprovações pendentes.
- **Git:** commits, branches, remoto oficial, tabela de sincronização e leitura de CI e deploy.
- **Tarefas:** quadro com responsável humano ou “humano + IA”, prazo, branch, arquivos e comentários.
- **Revisões:** PRs do GitHub com diff, checks e aprovação conforme o papel.
- **Equipe:** membros, papéis, matriz de permissões e convites.
- **Integrações:** provedores e matriz de capacidades, links de acesso (criar, escopo, revogar), MCP, agentes locais e Laboratório.
- **Memória:** decisões, convenções, problemas, auditorias e próximos passos, com busca, filtros e exportação para AGENTS.md e CONTEXT.md.
- **Atividade:** auditoria filtrável por ator, ação e período.

### 11.5 Domínios de componentes

Cada domínio é uma pasta em `features/` com `components`, `hooks`, `api`, `store` e `types`: `projects`, `workspace`, `editor`, `terminal`, `git`, `tasks`, `reviews`, `approvals`, `team`, `integrations`, `memory`, `activity`, `settings`, `agent-mode`, `auth` e `landing`. Primitivos genéricos ficam em `components/ui`, e estruturas de navegação em `components/layout`. Páginas em `app/` só compõem.

### 11.6 Estados e acessibilidade

- Toda lista ou bloco de dados trata vazio (com ação), carregando (skeleton), erro (com tentar de novo) e sucesso.
- Operações sensíveis pedem confirmação: commit, push, excluir arquivo ou branch, aprovar merge, revogar acesso.
- Permissão negada aparece como controle desabilitado com explicação.
- O ator aparece sempre do mesmo jeito: humano ou IA, com o provedor.
- Teclado completo, foco visível, ARIA, contraste AA e `prefers-reduced-motion`, verificados por `jsx-a11y` e axe nos testes e2e.

### 11.7 Design system

Tema escuro padrão, com claro e seguir o sistema. Tokens em variáveis CSS (cores semânticas, espaçamento, raios e sombras). Inter para interface e JetBrains Mono para código. Acento violeta. Semântica de estado: verde para sincronizado, azul para à frente, âmbar para atrás ou divergente, vermelho para conflito. Interface discreta, com poucas bordas e animações curtas, e densidade configurável na IDE.

### 11.8 Dados no cliente

O primeiro carregamento vem de Server Components via `server/queries`. Mutações e polling usam TanStack Query com o cliente tipado da API Hono. Eventos WebSocket invalidam consultas. Zustand guarda só estado de UI da IDE (abas, painéis, seleção). Zod valida nas fronteiras. Nenhum componente de apresentação faz requisição, e os hooks de cada feature concentram o acesso a dados.

### 11.9 Mobile e landing

No celular: gestão, tarefas, aprovações, atividade e leitura de arquivos e diffs, sem IDE. A landing simples da Fase 2 traz a frase central do produto, os três pilares, as cinco portas de acesso, a linha do tempo do fluxo de trabalho, o princípio fundamental e a chamada para ação. A versão final vem na Fase 10.

## 12. Estrutura de pastas

```
privatedev/
├── AGENTS.md  CONTEXT.md  README.md  CLAUDE.md (aponta para AGENTS.md)
├── server.ts                     # Next + WebSocket no mesmo servidor
├── docs/
│   ├── product/                  # visão, portas de acesso, capacidades
│   ├── architecture/             # camadas, runtime, segurança, contratos, migração
│   ├── design/                   # design system, layout da IDE
│   ├── decisions/                # ADRs numerados
│   └── workflows/                # git, entrega de tarefas por agentes
├── prisma/                       # schema, migrations, seed (YouLinkUp)
├── docker/                       # imagens de workspace, compose
├── scripts/                      # checagens de camadas e tamanho
├── tests/                        # unit, integration, e2e
└── src/
    ├── app/
    │   ├── (public)/             # landing, login, register, a/[token]
    │   ├── (app)/                # shell de gestão: dashboard, projects/...
    │   ├── workspaces/[id]/      # IDE em tela cheia
    │   ├── agent/                # modo agente
    │   └── api/[[...route]]/route.ts   # monta o Hono
    ├── features/<domínio>/       # components/ hooks/ api/ store/ types/
    ├── components/               # ui/ layout/ feedback/ providers/
    ├── shared/                   # contracts/ (Zod), permissions/, types/, utils/
    ├── i18n/                     # catálogos pt-BR (en depois)
    ├── styles/                   # tokens e globals
    └── server/
        ├── core/                 # por domínio: entity, ports, use-cases/
        │   ├── projects/  workspaces/  files/  git/  terminal/
        │   ├── tasks/  agents/  memory/  approvals/  audit/
        │   └── authz/            # papéis, escopos, políticas
        ├── infra/                # db/ runtime/ git/ github/ secrets/ queue/
        ├── adapters/             # http/ (Hono)  mcp/  ws/  webhooks/  next/
        ├── queries/              # leituras para Server Components
        └── config/               # env.ts (Zod)
```

Não criar pastas vazias: cada domínio nasce na fase que o usa. Cada pasta de domínio expõe um `index.ts` público, e o resto do código importa só por ele.

## 13. Governança e qualidade

### 13.1 Regras obrigatórias e como são impostas

| Regra | Como é imposta |
| --- | --- |
| Máximo de 300 linhas por arquivo de código escrito à mão; imports, tipos e comentários contam. Arquivos gerados (migrations, lockfile, cliente Prisma) ficam de fora | ESLint `max-lines` em 300, sem ignorar linhas em branco nem comentários; o CI bloqueia |
| Funções curtas e simples | `max-lines-per-function` e `complexity` como erro |
| Componentização: um componente por arquivo, páginas só compõem, sem regra de negócio em componente | `react/no-multi-comp`, regras de camada e revisão |
| TypeScript estrito (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) | `tsc --noEmit` |
| Proibido `any`, `@ts-ignore`, `eslint-disable` e double casting | typescript-eslint (`no-explicit-any`, `ban-ts-comment`), plugin eslint-comments e `no-restricted-syntax` |
| `unknown` só em fronteiras (JSON, catch) e estreitado na hora com Zod ou type guard | Revisão |
| Zero warnings | `eslint --max-warnings 0` |
| Camadas e ciclos respeitados; cliente nunca importa `server/**`; Prisma só em `infra` | `eslint-plugin-boundaries` ou dependency-cruiser, `import/no-cycle` e `server-only` |
| Dados fictícios só em `prisma/seed` e testes | Revisão e busca no CI |
| Acessibilidade | `jsx-a11y` e axe no Playwright |
| Dependências justificadas | ADR para cada dependência relevante; `npm audit` no CI |
| Sem erros no console | Testes e2e falham em `console.error` |

As duas propostas pediam uma regra de 300 linhas e lint limpo. Aqui elas deixam de depender de disciplina: o CI recusa o código que as violar.

```
npm run typecheck    # tsc --noEmit
npm run lint         # eslint . --max-warnings 0
npm run check:arch   # camadas e ciclos
npm run test         # vitest
npm run e2e          # playwright
npm run check        # tudo acima + build
```

### 13.2 Documentação

- **AGENTS.md:** regras da seção 13.1, mapa de camadas, padrões de componente e de caso de uso, nomenclatura, como adicionar uma funcionalidade (contrato, caso de uso, adaptador, hook, componente, testes, docs), proibições e como entregar. Todo agente lê antes de alterar qualquer arquivo.
- **CONTEXT.md:** memória técnica do projeto: o que é, princípios, portas de acesso, arquitetura, estado atual (feito, em andamento, pendente), decisões com links para ADRs, problemas conhecidos e próximos passos. Atualizado em mudanças estruturais, não a cada commit.
- **README.md:** instalar, variáveis de ambiente, subir o Postgres, rodar, testar, gerar o build, contribuir e onde está a documentação.
- **docs/:** arquitetura, design, produto, fluxos e ADRs numerados. A matriz de capacidades dos provedores é gerada a partir do registro.
- **Arquivos-ponte** como `CLAUDE.md`, de uma linha, apontando para `AGENTS.md`. O nome em maiúsculas é a convenção que várias ferramentas de agente procuram sozinhas. Se preferir os nomes em minúsculas da proposta B, basta renomear, mas essa detecção automática se perde.

### 13.3 Fluxo de trabalho dos agentes

1. Ler `AGENTS.md` e `CONTEXT.md`.
2. Entender a tarefa e os domínios envolvidos.
3. Procurar o que já existe antes de criar algo novo.
4. Apresentar um plano curto.
5. Implementar em passos pequenos: contrato, caso de uso, adaptador, hook, componente.
6. Reutilizar componentes e casos de uso existentes.
7. Escrever ou atualizar testes.
8. Rodar `npm run check` e corrigir tudo.
9. Atualizar a documentação afetada (CONTEXT.md em mudança estrutural, ADR em decisão).
10. Entregar relatório: arquivos alterados, resultado das verificações, decisões e pendências.

**Definição de pronto:** `npm run check` verde; nenhum arquivo acima de 300 linhas; estados de vazio, carregando e erro cobertos; permissões e auditoria aplicadas; testes do caso de uso e do fluxo principal; documentação atualizada; nenhuma dependência nova sem ADR.

### 13.4 Testes e Git do próprio projeto

- **Unitários:** `core` com portas falsas, rápidos e sem Next.
- **Integração:** Postgres e Docker reais no CI.
- **Contrato:** cada rota da API e cada ferramenta MCP contra o schema Zod.
- **E2E (Playwright):** fluxo manual completo, modo agente, aprovação de push e revogação de link.
- **Laboratório de compatibilidade:** execução periódica contra IAs reais.
- **Git:** trunk com branches curtas, Conventional Commits, PR obrigatório com CI verde e `main` protegida.

## 14. Roadmap

A ordem segue risco e dependência, em fatias verticais: cada fase entrega algo utilizável de ponta a ponta (contrato, caso de uso, API, UI e testes). Antes de qualquer investimento grande, a Fase 0 roda três spikes.

| Spike | Pergunta | Experimento | Saída |
| --- | --- | --- | --- |
| S1 Modo visual | IAs reais conseguem abrir o link, manter sessão, editar, salvar e executar comando? | Rotas `/agent` mínimas com link de acesso, testadas em pelo menos dois provedores e planos | Matriz inicial de capacidades; define o peso de visual, MCP e copiar e colar |
| S2 Runtime | Docker rootless com limites e terminal por WebSocket no servidor customizado é viável e seguro? | Contêiner com limites, xterm, reconexão, tentativas básicas de escape e medição de consumo | Go ou no-go do runtime; limites padrão |
| S3 Git seguro | O broker bloqueia e libera o push conforme a política? | GitHub App, credential helper e push com aprovação | Broker validado ou plano B com PAT cifrado |

| Fase | Entrega | Critério de saída | Esforço\* |
| --- | --- | --- | --- |
| 0. Fundação e spikes | Repositório, tooling, CI, documentos (AGENTS, CONTEXT, README, ADRs), env, Postgres, camadas, tokens de design, S1 a S3 | `npm run check` verde; spikes documentados; ADRs aprovados | 2 a 3 sem |
| 1. Núcleo e contratos | Auth, organizações, projetos, membros, RBAC, política, auditoria, esqueleto da API Hono e seeds | Casos de uso testados sem Next; API tipada ponta a ponta | 2 sem |
| 2. Design system e gestão | Primitivos de UI, shells, landing simples, login, dashboard, projetos, equipe e convites | Jornada pós-login completa com dados reais e estados de vazio, erro e carregando | 3 sem |
| 3. Workspace e IDE | Provisionamento, arquivos no contêiner, explorer, Monaco, abas, salvar, busca, diff e concorrência por hash | Editar e salvar arquivos de um repositório real | 3 sem |
| 4. Terminal e Git | xterm e WebSocket, sessões, execução, GitHub App, broker, commit, push, sincronização e PR | Fluxo manual completo até o GitHub, com CI visível | 3 a 4 sem |
| 5. Acesso por IA | Links, modo agente, copiar e colar, Painel de Agentes, revogação, aprovações e Laboratório | Uma IA real conclui uma tarefa de ponta a ponta com aprovação de push | 2 a 3 sem |
| 6. MCP | Servidor MCP, OAuth, ferramentas, escopos e testes por cliente | Pelo menos um cliente MCP real opera o projeto | 2 a 3 sem |
| 7. Colaboração | Tarefas e atribuições a humanos e IAs, revisões, presença, notificações e atividade | Equipe híbrida trabalha em branches separadas com revisão | 3 a 4 sem |
| 8. Memória técnica | CRUD, busca textual, pacote de contexto, sincronização com AGENTS e CONTEXT, embeddings opcionais | Uma segunda IA continua o trabalho só pela memória | 2 sem |
| 9. Agente local | CLI, device code, MCP stdio e sincronização por Git | Agente local executa uma tarefa no workspace | 3 sem |
| 10. Produção | Revisão de segurança, backups com restauração testada, observabilidade, carga, preview de portas, acessibilidade, performance e landing final | Checklist de produção aprovado | 3 a 4 sem |

\*Ordem de grandeza para 1 a 2 pessoas trabalhando com agentes. Revisar depois dos spikes.

Dentro da Fase 5, a primeira entrega é o modo leitura por link (seção 7.8), seguida do modo agente com escrita, do copiar e colar e da aprovação de push.

**MVP = Fases 0 a 5**, cerca de 15 a 18 semanas. Critérios de aceite do MVP:

1. Sem IA: importar um repositório do GitHub, editar, rodar testes no terminal, commitar, dar push de uma branch e ver o CI.
2. Convidar uma pessoa como Developer e trabalharem em workspaces separados.
3. Uma IA real, por link, executa uma tarefa, e o push só sai depois de aprovação.
4. Revogar o link interrompe o acesso imediatamente.
5. Toda ação aparece na auditoria com o ator completo.
6. `npm run check` verde e nenhum arquivo acima de 300 linhas.

## 15. Riscos e fora de escopo

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Provedores ou planos não suportam modo visual ou MCP | Alto | Spike S1 antes de investir; cinco portas; copiar e colar universal; matriz honesta |
| Escape de contêiner ou abuso de recursos | Alto | Rootless, limites, rede restrita, spike S2, gVisor ou Sysbox no roadmap |
| Vazamento de credenciais | Alto | Broker, tokens curtos e branch protection |
| Prompt injection | Alto | Conteúdo como dado, escopos mínimos, aprovação de push e saída de rede restrita |
| Escopo crescer demais | Alto | MVP com seis critérios, fases com saída verificável e lista de fora de escopo |
| Mudança de termos ou capacidades dos provedores | Médio | Laboratório periódico e registro com datas; nenhuma dependência de um provedor |
| Servidor customizado limita a hospedagem do Next | Médio | Assumido: VPS com Docker; extração do gateway WS já prevista |
| Custo de infraestrutura por workspace | Médio | Suspensão por ociosidade, cotas e limites por projeto |
| Tipos do Hono pesados no `tsc` em API grande | Baixo | Routers por domínio, medição na Fase 1; alternativa: Route Handlers com contratos Zod |
| Dependência do GitHub | Baixo | Porta `GitProvider` |

**Fora de escopo na versão inicial:** edição colaborativa em tempo real (CRDT), chat de IA próprio, hospedagem Git própria (Forgejo), deploy executado pela PrivateDev, modelo de cobrança e IDE no celular.

## 16. Decisões em aberto e próximos passos

Decisões que ainda dependem de você:

1. **Instância própria ou multi-tenant?** O plano assume uma instância do dono, com organizações e projetos, modelada para virar multi-tenant depois. Multi-tenant de verdade custa caro em isolamento, cotas e abuso.
2. **Quais provedores e planos entram no spike S1?** Por exemplo, ChatGPT, Claude, Gemini e DeepSeek, com os planos que você realmente tem.
3. **GitHub App ou PAT no começo?** O App é o recomendado; o PAT cifrado serve de plano B.
4. **Onde hospedar?** VPS com Docker e capacidade inicial.
5. **Idioma:** pt-BR primeiro, com i18n desde o início.

Próximos passos após a aprovação:

1. Gerar `AGENTS.md`, `CONTEXT.md`, `README.md` e os ADRs iniciais a partir deste plano: 0001 Next.js com backend em camadas, 0002 Hono como API, 0003 servidor customizado e WebSocket, 0004 Prisma e Postgres, 0005 Better Auth, 0006 Docker rootless e `WorkspaceRuntime`, 0007 GitHub App e broker de credenciais, 0008 modo agente e links de acesso.
2. Executar a Fase 0.
3. Rodar os spikes S1 a S3 e revisar este plano com os resultados.
