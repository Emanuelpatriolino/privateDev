# ADR-0007 — Prisma e PostgreSQL (Fase 1)

Status: aceito — validado na Fase 1 (Prisma 7 com driver adapter pg)

## Contexto

Decisão da conversa original: PostgreSQL com Prisma, repositórios atrás de portas, ORM trocável.

## Decisão (planejada)

- Prisma como ORM, atrás das portas do `core`; só `src/server/infra/db` importa o cliente.
- Migrations versionadas; seeds de exemplo apenas em `prisma/seed` (conteúdo hoje espelhado em `src/mocks/`).
- Isolamento por organização (`orgId`) em todas as consultas.

## Consequências

- O modelo de tipos do frontend (`src/shared/types/`) já segue os campos essenciais da seção 9 do plano, para a migração de dados ser direta.
- Frontend não é afetado: continua consumindo `features/*/api/`.
