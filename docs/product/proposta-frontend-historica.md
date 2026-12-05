# Proposta de Frontend — PrivateDev

> Plano de construção completo. Nada é implementado antes da aprovação deste documento.
> Contexto do produto: `contexto.md`. Regras de execução: `agents.md`.

---

## 1. Resumo da proposta

Construir **o frontend completo da PrivateDev** como um produto navegável, com dados mockados realistas, cobrindo toda a jornada descrita no documento do produto:

- Landing + autenticação (as 4 portas de acesso e os 3 pilares contados na interface).
- Dashboard de projetos e organizações.
- **IDE web** (núcleo do produto): explorer, Monaco Editor, abas, terminal simulado, git, painel de IA.
- Gestão de projeto: git/sincronização com GitHub, tarefas (responsáveis humanos e IAs), equipe/papéis, integrações de provedores, memória técnica compartilhada.
- Qualidade garantida por regras duras: arquivos ≤ 300 linhas, 100% componentizado, lint e tsc limpos.

---

## 2. Princípios traduzidos em interface

| Princípio do produto | Onde aparece na UI |
| --- | --- |
| Manual primeiro | IDE 100% operável sem IA; nada de IA é prerequisite para editar/salvar/testar |
| IA opcional, 4 modos | Tela de Integrações: modos visual, MCP, conector, agente local — cada um com status por provedor/plano |
| Salvar ≠ Commit ≠ Push ≠ Deploy | Toolbar com ações separadas, cada uma com confirmação e permissão própria |
| GitHub oficial | Tela de Git com tabela de sincronização (Sincronizado / À frente / Atrás / Divergente / Conflito) |
| Conhecimento do projeto | Tela de Memória técnica: decisões, convenções, auditorias, próximas etapas |
| Capacidades por provedor | Tabela de capacidades validadas por provedor (não presumir nada) |

---

## 3. Design system

- **Tema escuro de IDE** (referência: VS Code / Linear): fundo `#0B0F1A`, superfícies em camadas, acento violeta + verde para estados de sucesso/sincronizado, âmbar para divergência, vermelho para conflito.
- Tipografia: Inter (interface) + JetBrains Mono (código/terminal).
- Tokens centralizados em `globals.css` (cores, espaçamento, raios, sombras).
- Componentes base próprios (padrão shadcn/Radix + Tailwind) em `components/ui/`.
- Landing em tema escuro consistente com a IDE (estilo Vercel/Linear).

---

## 4. Fases de implementação (ordem de construção)

Cada fase termina com `npm run lint`, `npx tsc --noEmit` e conferência visual no navegador.

### Fase 0 — Fundação
Scaffold Next.js + TypeScript strict + Tailwind + ESLint; `globals.css` com tokens; alias `@/`; estruturas de pastas; mocks iniciais (projeto exemplo **YouLinkUp** com membros do documento).
*Entrega: projeto rodando, lint/tsc limpos.*

### Fase 1 — Design system (components/ui)
~15 primitivos: button, input, textarea, select, badge, card, modal/dialog, tabs, table, tooltip, dropdown-menu, toast, skeleton, empty-state, avatar.
*Entrega: primitivos prontos e usados por todas as fases seguintes.*

### Fase 2 — Shell e navegação
AppShell (sidebar global + topbar), project-nav (navegação interna do projeto), page-header, user-menu; rotas vazias já funcionando.
*Entrega: esqueleto navegável de todas as telas.*

### Fase 3 — Landing + autenticação
Landing (hero, 3 pilares, 4 modos de acesso, linha do tempo do fluxo de trabalho, CTA), login, cadastro.
*Entrega: entrada pública do produto completa.*

### Fase 4 — Dashboard + visão geral do projeto
ProjectCard, ActivityFeed, StatCard, CreateProjectModal; visão geral do projeto com badge de sincronização.
*Entrega: experiência pós-login completa.*

### Fase 5 — IDE core (a maior fase)
ActivityBar, FileExplorer (árvore mock), EditorTabs + Monaco integrado, indicador de não salvo, salvar manual/autosave, DiffViewer, StatusBar.
*Entrega: o coração do produto — editar e salvar arquivos de verdade (em memória).*

### Fase 6 — Terminal + Git + CommandPalette
TerminalPanel (múltiplas sessões simuladas, histórico), GitPanel lateral, CommandPalette (Ctrl+K), tela `/git` completa (commits, branches, remotos, tabela de sincronização).
*Entrega: fluxo Salvar → Commit → Push contado visualmente.*

### Fase 7 — Colaboração e IA
Tarefas (board com responsáveis humano/IA, assignee-chip), Equipe (papéis + matriz de permissões), Integrações (provedores, capacidades, geração de link de acesso, status MCP), Memória técnica (decisões, auditorias, próximas etapas).
*Entrega: os pilares 2 e 3 visíveis e navegáveis.*

### Fase 8 — Polimento
Responsividade, acessibilidade, empty states de todas as telas, skeletons, revisão final de consistência visual, build de produção limpo.
*Entrega: frontend completo, pronto para plugar backend na próxima etapa.*

---

## 5. Estimativa de tamanho

| Fase | Arquivos novos (aprox.) | Arquivos < 100 linhas | Maior desafio |
| --- | --- | --- | --- |
| 0 | 10 configs + 6 mocks | — | config strict sem erros |
| 1 | ~15 componentes | todos | consistência dos primitivos |
| 2 | ~8 | todos | estados ativos de navegação |
| 3 | ~10 | maioria | landing com storytelling do produto |
| 4 | ~10 | todos | feed de atividade com autores humano/IA |
| 5 | ~20 | maioria | Monaco + abas + estado não salvo (store) |
| 6 | ~18 | maioria | CommandPalette e simulação de terminal |
| 7 | ~25 | maioria | matriz de permissões e capacidades por provedor |
| 8 | ajustes | — | consistência |

Total estimado: **~120 arquivos**, nenhum acima de 300 linhas, maioria entre 40 e 150.

---

## 6. Garantia de qualidade (aplicada em toda fase)

1. `npm run lint` → 0 erros, 0 avisos.
2. `npx tsc --noEmit` → 0 erros.
3. Nenhum arquivo > 300 linhas (verificado antes de cada entrega).
4. Toda tela conferida no navegador.
5. `npm run build` limpo ao final de cada fase que fecha um ciclo.

---

## 7. O que esta proposta precisa de você

1. **Aprovar ou ajustar o tema visual** (proposto: dark IDE, violeta como acento — aberto a outra paleta).
2. **Aprovar a lista de telas** (seção 4 de `contexto.md`) — algo a acrescentar ou cortar?
3. **Aprovar a ordem das fases** (IDE cedo, em Fase 5).
4. Definir se a landing deve ser incluída já ou se começa direto no app.

Com aprovação, a execução começa pela Fase 0.
