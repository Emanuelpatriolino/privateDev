# ADR-0009 — Modo leitura por link e importação de patch

Status: aceito

## Contexto

A versão atualizada do plano (seções 7.5, 7.7 e 7.8) acrescenta a quinta porta de acesso (copiar e colar) e define o **modo leitura por link** como a primeira entrega da Fase 5: uma IA de chat com acesso a páginas web lê o projeto em texto puro, aponta o erro (arquivo, linha e motivo) e devolve um diff, que a pessoa aplica pela importação de patch. O plano também exige que a tela de Integrações explique **o que uma IA de chat precisa para editar o projeto** (seção 7.7), da porta mais confiável para a menos confiável.

Cinco condições do modo leitura (7.8): texto simples sem depender de JavaScript, sem login (token na URL, somente leitura, validade curta), alcançável pela internet pública, páginas navegáveis por links e páginas pequenas (paginação).

## Decisão

1. **Modo leitura por link em rotas públicas server-rendered:**
   - `/a/[token]` aceita dois tokens de demonstração: `pdl_demo` (modo visual, entra no `/agent`) e `pdl_leitura` (modo leitura).
   - `/a/[token]/arquivos` lista os arquivos como links comuns, sem JavaScript e sem login.
   - `/a/[token]/arquivo/[...path]` exibe o conteúdo em `<pre>` com paginação de 200 linhas e banner de somente leitura, orientando a IA a devolver um diff.
   - Dados servidos por um módulo neutro (`features/workspace/api/file-store.ts`), sem diretiva `"use client"`, para Server Components e cliente.
2. **Copiar e colar em Integrações:** cartão com pacote de contexto (simulação de download com tarefa, memória e convenções) e **importar patch**: a pessoa cola o diff, a UI faz parse leve dos caminhos (`+++ b/<path>`), valida (equivalente de `git apply --check`) e aplica no workspace de agente com autoria atribuída ("ChatGPT via Emanuel").
3. **Tabela 7.7 em Integrações:** as quatro portas de edição por chat (conector MCP, API HTTP com token, agente de navegador, copiar e colar) com o que a IA ganha, do que depende e o status de validação.

## Consequências

- IAs sem MCP e sem navegação ficam cobertas de ponta a ponta na UI (ler → devolver diff → aplicar patch), sem prometer capacidades não validadas.
- As rotas de leitura reforçam segurança por desenho: somente leitura, expiração curta e revogação (o token não existe no banco nesta fase, apenas na demo).
- O importador de patch é simulação de UI; o backend real validará com `git apply --check` (Fase 5 do plano).
