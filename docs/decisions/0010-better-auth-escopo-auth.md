# ADR-0010 — Better Auth só para identidade; organizações são domínio próprio

Status: aceito (validado na Fase 1)

## Contexto

O plano (seção 4) fixa Better Auth para autenticação e lista "organizações"
entre suas capacidades. O plugin de organização do Better Auth cria tabelas
próprias (organization, member, invitation), mas o plano exige isolamento
por `orgId` em todas as consultas (seção 9), matriz de papéis própria
(seção 6.2) e convites com hash de token e expiração controlada pelo núcleo.

## Decisão

- Better Auth gerencia **identidade e sessão**: User, Session, Account e
  Verification (e-mail/senha na Fase 1; GitHub OAuth na Fase 2).
- Organizações, membros, convites e papéis são **domínio do núcleo**
  (`src/server/core/organizations`) com repositórios Prisma em `infra` —
  o plugin de organização do Better Auth não é usado.
- A sessão identifica o ator; o papel é resolvido por escopo (membership
  por organização) na borda HTTP, antes de entrar no pipeline do caso de uso.

## Consequências

- O núcleo continua puro e testável sem Next (portas falsas nos testes).
- Migração futura para Node próprio não arrasta o domínio de organizações.
- Quando Better Auth trouxer recursos que valham o plugin (ex.: equipes
  multi-tenant prontas), a troca é discutida em ADR novo — as portas
  `MembershipRepository`/`OrganizationRepository` já isolam o resto.
