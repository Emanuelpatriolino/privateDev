# ADR-0001 — Next.js (App Router) + React + TypeScript estrito

Status: aceito

## Contexto

O plano final fixa um só deploy no MVP e exige migração futura do backend para Node próprio. O frontend precisa de Server Components, rotas em grupos e tipagem forte nas fronteiras.

## Decisão

Next.js 16 (App Router), React 19, TypeScript com `strict`, `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes`, versão fixada no lockfile. `src/` com alias `@/`.

## Consequências

- Params de rota são Promise (`await params`); Turbopack é o padrão de dev e build.
- Estrutura de pastas pronta para receber `src/server/**` sem reorganizar o frontend.
- `npm run check` bloqueia qualquer regressão de tipo.
