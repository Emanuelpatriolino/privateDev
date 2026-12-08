/**
 * Domínio de execução (Fase 4, seção 6.6). O barrel é a fachada pública:
 * o resto do código importa só por aqui (plano, seção 12).
 */
export type { ExecPort, ExecResultEntity } from "@/server/core/exec/ports";
export { runCommand } from "@/server/core/exec/use-cases/run-command";
