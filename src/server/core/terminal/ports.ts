import type {
  TerminalOpenInput,
  TerminalSessionEntity,
} from "@/server/core/terminal/entity";

/**
 * Porta de terminal interativo (Fase 4, seção 6.6): sessões persistentes
 * com entrada/saída em streaming. Implementação local via shell hoje;
 * `docker exec -i` no contêiner rootless mantém o contrato (ADR-0006).
 */
export interface TerminalPort {
  open(input: TerminalOpenInput): Promise<TerminalSessionEntity>;
  /** Entrada do usuário (teclas) para o processo da sessão. */
  write(sessionId: string, data: string): void;
  resize(sessionId: string, cols: number, rows: number): void;
  close(sessionId: string): Promise<void>;
}
