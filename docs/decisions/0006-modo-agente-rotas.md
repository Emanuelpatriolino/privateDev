# ADR-0006 — Modo agente: rotas simples e semânticas

Status: aceito

## Contexto

Monaco e xterm renderizam de forma virtualizada, o que atrapalha IAs que navegam pelo DOM (porta visual). A interface do modo agente precisa de HTML simples, semântico e previsível.

## Decisão

Rotas `/agent/**` separadas da IDE, com a mesma camada de dados dos mocks:

- `/agent` — guia: o que o agente pode fazer e seus limites.
- `/agent/files` — árvore como lista de links; `/agent/raw/[...path]` em texto puro.
- `/agent/files/edit/[...path]` — `<textarea>` com botão "Salvar" rotulado enviando `baseHash`.
- `/agent/terminal` — `<input>` + botão "Executar" + saída em `<pre>`.

Nada de hover, arrastar ou atalhos; estados descritos em texto ("Salvo às 14:02"). Acessível também para leitores de tela.

## Consequências

- Mesmos casos de uso da IDE, outra casca — nenhuma regra duplicada.
- Serve de base para o spike S1 (validação do modo visual com IAs reais).
