# ADR-0004 — Editor Monaco para humanos, xterm como exibição

Status: aceito

## Contexto

A IDE precisa de editor profissional; Monaco é o núcleo do VS Code. O terminal da plataforma será executado em runtime isolado (contêiner) com xterm.js como exibição — o componente nunca executa nada por si só.

## Decisão

- Monaco via `@monaco-editor/react`, carregado com `ssr: false`; abas, indicador de não salvo, Ctrl+S, autosave opcional e diff lado a lado.
- xterm.js (`@xterm/xterm` + addon-fit) apenas exibe; nesta fase de frontend, a saída vem de um serviço Fake embutido em `features/terminal/` com as mesmas interfaces que depois conversarão com o WebSocket.
- Ambos usam carregamento dinâmico (só cliente) e não participam do SSR.

## Consequências

- Monaco carrega workers por CDN (jsdelivr) no cliente; bundle local é otimização futura.
- O contrato do terminal (`CommandSession`) já nasce pronto para o gateway real.
