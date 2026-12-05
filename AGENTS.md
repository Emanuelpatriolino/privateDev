# AGENTS.md — Regras para agentes (humanos ou IAs)

> Todo agente lê este arquivo e o CONTEXT.md **antes** de alterar qualquer arquivo.
> Fonte do produto: `docs/product/plano-final-plataforma.md` (seções 11 e 13 governam o frontend).

## Regras obrigatórias (impostas por ESLint e CI)

| Regra | Como é imposta |
| --- | --- |
| Máximo de **300 linhas** por arquivo de código escrito à mão (imports, tipos e comentários contam) | ESLint `max-lines: 300` |
| Funções curtas e simples | `max-lines-per-function: 120`, `complexity: 12` |
| Um componente por arquivo; páginas só compõem; nenhuma regra de negócio em componente | Convenção + revisão |
| TypeScript estrito (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) | `npm run typecheck` |
| Proibido `any`, `@ts-ignore`, `eslint-disable`, double casting (`as unknown as`) | typescript-eslint + `no-restricted-syntax` |
| **Zero warnings** | `npm run lint` (roda com `--max-warnings 0`) |
| `unknown` só em fronteiras (JSON, catch), estreitado na hora | Revisão |
| Dados fictícios só em `src/mocks/` | Revisão |
| Dependência nova exige ADR em `docs/decisions/` | Revisão |

## Camadas (frontend)

```
src/app/**            rotas; apenas compõe componentes (fino)
src/features/<domínio>/  components/ hooks/ api/ store/ types/ do domínio
src/components/ui     primitivos genéricos, sem conhecimento de domínio
src/components/layout estruturas de navegação (shell, sidebar, topbar)
src/components/common exibições cross-domain (ator, estados)
src/shared            types/, permissions/, utils/, constants/ — sem React
src/mocks             seeds tipados (futuro prisma/seed)
src/i18n              catálogos de texto compartilhados (pt-BR)
```

Proibições de dependência:
- `shared` não importa React nem nada do projeto.
- `ui` não importa de `features` nem de `mocks`.
- `features` não importa de `features` de outro domínio por caminho interno; use `components/common` ou `shared`.
- Páginas (`app/`) não fazem lógica: compõem e passam props.

## Convenções

- Componentes PascalCase, um por arquivo, nome do arquivo = nome do componente.
- Hooks `useXxx`, stores `xxx-store`, constantes UPPER_SNAKE_CASE.
- Imports absolutos `@/`.
- Estilos: Tailwind com tokens semânticos de `src/styles/globals.css`; sem hex direto em componente; sem style inline.
- **Identificadores e rotas em inglês; textos da interface em pt-BR.**
- Ícones: `lucide-react`. Nada de emojis na UI.
- Semântica de estado: verde = sincronizado/ok, azul = à frente, âmbar = atrás/divergente, vermelho = conflito/erro.
- O ator (humano ou IA) sempre aparece igual: `ActorChip` com provedor quando for IA.

## Fluxo de trabalho por tarefa

1. Ler `AGENTS.md` e `CONTEXT.md`.
2. Procurar o que já existe antes de criar (componente, hook, util).
3. Implementar em passos pequenos: tipo → mock/api → componente → página.
4. Estados obrigatórios: vazio (com ação), carregando (skeleton), erro (com tentar de novo).
5. Operações sensíveis (commit, push, excluir, aprovar merge, revogar acesso) usam `ConfirmDialog`.
6. Rodar `npm run lint` e `npm run typecheck`; corrigir tudo até 0/0.
7. Conferir a tela no navegador.
8. Atualizar CONTEXT.md em mudança estrutural; ADR em decisão nova.

## Comandos

```bash
npm run dev          # desenvolvimento (porta 3000)
npm run lint         # eslint --max-warnings 0
npm run typecheck    # tsc --noEmit
npm run build        # build de produção
npm run check        # typecheck + lint + build
```

## Nota sobre Next 16

Esta é uma versão do Next.js com mudanças relevantes (params assíncronos, Turbopack padrão, layout de rotas). Consulte `node_modules/next/dist/docs/` quando em dúvida antes de presumir convenções antigas.
