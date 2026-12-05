# ADR-0002 — Stack de UI e estado do cliente

Status: aceito

## Contexto

O frontend precisa de primitivos acessíveis, paleta de comandos, painéis redimensionáveis, editor e terminal, sem duplicar estado derivável do servidor.

## Decisão

- Tailwind CSS 4 com tokens semânticos em variáveis CSS; componentes próprios no padrão shadcn (Radix UI como base dos interativos).
- Lucide React para ícones; sonner para toasts; next-themes para tema.
- TanStack Query para dados do servidor (hoje alimentados pelos hooks mockados de `features/*/api/`); Zustand somente para estado de UI da IDE (abas, painéis, seleção).
- cmdk para a paleta de comandos; react-resizable-panels para o layout da IDE.

## Consequências

- Trocar mocks por API real não muda componentes: só as funções dentro de `features/*/api/`.
- Cada dependência relevante desta lista se justifica por ADR; novas exigem ADR próprio.
