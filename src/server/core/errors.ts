/**
 * Erros de domínio do núcleo (TypeScript puro, sem Next nem HTTP).
 * Os adaptadores traduzem cada classe para o status HTTP correto:
 * PermissionDenied → 403, NotFound → 404, Conflict → 409, InvalidInput → 400.
 */

export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class PermissionDeniedError extends DomainError {}

/** Política "pedir aprovação": a operação fica pendente (seção 6.4). */
export class PendingApprovalError extends DomainError {}

export class NotFoundError extends DomainError {}

export class ConflictError extends DomainError {}

export class InvalidInputError extends DomainError {}
