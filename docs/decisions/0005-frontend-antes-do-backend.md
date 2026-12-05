# ADR-0005 — Frontend antes do backend, com fronteira de dados trocável

Status: aceito

## Contexto

A ordem aprovada foi construir todo o frontend primeiro, com dados mockados, sem perder a estrutura que o backend (Fase 1+) vai preencher.

## Decisão

- Seeds tipados em `src/mocks/` (mesmo conteúdo futuro do `prisma/seed`): projeto YouLinkUp e equipe do exemplo.
- Cada domínio acessa dados só pelos hooks de `features/<domínio>/api/`, hoje resolvidos com os mocks (Promise + TanStack Query). Quando a API Hono existir, apenas essas funções mudam.
- Contratos de tipos em `src/shared/types/` seguem o modelo de dados da seção 9 do plano.
- Autenticação é simulada (sessão mockada de Emanuel); formulários já validam com Zod + React Hook Form.

## Consequências

- Nenhum componente sabe de onde vêm os dados.
- Estado de sessão/projeto mockado facilita demonstrar permissões e papéis reais da matriz.
