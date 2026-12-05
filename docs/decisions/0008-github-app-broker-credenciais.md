# ADR-0008 — GitHub App e broker de credenciais (Fase 4)

Status: proposto — validar no spike S3

## Contexto

O push sai da PrivateDev para o GitHub oficial sem que credenciais entrem no workspace. A operação é separada: Salvar ≠ Commit ≠ Push; push de IA pede aprovação humana; branch protegida nunca recebe push.

## Decisão (planejada)

- GitHub App como integração principal: token de instalação de curta duração (1 h), restrito ao repositório, entregue ao `git credential helper` do workspace só depois da checagem de política.
- Token nunca em arquivo, variável de ambiente ou log. Plano B: PAT de escopo mínimo cifrado (AES-256-GCM).
- Branch protection no GitHub continua obrigatória (proteção dupla).
- Webhooks com HMAC e idempotência alimentam as telas de Git, Revisões e CI/Deploy (leitura).

## Consequências

- A UI de Git já modela os cinco estados de sincronização e os fluxos de aprovação que o broker vai exigir.
