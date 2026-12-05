# ADR-0003 — Identidade visual, tema e design tokens

Status: aceito

## Contexto

Decisão fechada do plano: identidade híbrida — estrutura familiar de VS Code com identidade própria; tema escuro padrão com claro e sistema disponíveis.

## Decisão

- Tokens semânticos em `src/styles/globals.css` (cores, espaçamento, raios, sombras) mapeados para o Tailwind via `@theme inline`.
- Tema escuro padrão; classe no `<html>` controlada por next-themes (claro e sistema disponíveis).
- Acento violeta. Semântica de estado: verde = sincronizado/ok, azul = à frente, âmbar = atrás/divergente, vermelho = conflito/erro.
- Inter para interface, JetBrains Mono para código, via `next/font/google`.
- Interface discreta: poucas bordas, animações curtas, respeito a `prefers-reduced-motion`.

## Consequências

- Componentes usam só tokens semânticos (`bg-surface`, `text-muted`); hex fica nos tokens.
- Novo tema (ou ajuste de contraste) é mudança de variáveis, não de componentes.
