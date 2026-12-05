import {
  ConflictError,
  DomainError,
  InvalidInputError,
  NotFoundError,
  PendingApprovalError,
  PermissionDeniedError,
} from "@/server/core/errors";

/**
 * Tradução de erros de domínio para respostas HTTP. Nada de regra de
 * negócio aqui: só o mapeamento da borda (plano, seção 5.2).
 */
export interface ErrorBody {
  error: string;
  operation?: string | undefined;
}

const STATUS_BY_ERROR: Array<[new (...args: never[]) => DomainError, number]> = [
  [InvalidInputError, 400],
  [PermissionDeniedError, 403],
  [NotFoundError, 404],
  [ConflictError, 409],
];

export function errorResponse(error: unknown): { status: number; body: ErrorBody } {
  if (error instanceof PendingApprovalError) {
    return { status: 202, body: { error: error.message, operation: "pending_approval" } };
  }
  for (const [kind, status] of STATUS_BY_ERROR) {
    if (error instanceof kind) {
      return { status, body: { error: error.message } };
    }
  }
  if (error instanceof DomainError) {
    return { status: 422, body: { error: error.message } };
  }
  return { status: 500, body: { error: "Erro interno do servidor." } };
}

/** Envolve handlers para que qualquer DomainError vire resposta correta. */
export async function withErrorHandling<T>(
  handler: () => Promise<T>,
): Promise<{ ok: true; data: T } | { ok: false; status: number; body: ErrorBody }> {
  try {
    return { ok: true, data: await handler() };
  } catch (error) {
    const mapped = errorResponse(error);
    return { ok: false, status: mapped.status, body: mapped.body };
  }
}

export function jsonError(status: number, body: ErrorBody): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=UTF-8" },
  });
}
