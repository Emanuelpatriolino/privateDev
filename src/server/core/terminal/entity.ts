/**
 * Entidades de terminal interativo (Fase 4, fatia 2). Uma sessão é um
 * shell de longa duração no runtime do workspace — o WebSocket do
 * servidor customizado é só o transporte; o núcleo conhece o contrato.
 */

export interface TerminalSessionEntity {
  id: string;
  workspaceId: string;
  userId: string;
  createdAt: Date;
}

/** Eventos que a infra publica para o transporte (gateway WebSocket). */
export interface TerminalEvents {
  onData: (sessionId: string, data: string) => void;
  onExit: (sessionId: string, code: number) => void;
}

export interface TerminalOpenInput {
  workspaceId: string;
  userId: string;
  /** Diretório inicial relativo à raiz do workspace. */
  cwd?: string | undefined;
  cols: number;
  rows: number;
  events: TerminalEvents;
}
