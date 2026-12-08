import { z } from "zod";

/**
 * Variáveis de ambiente do servidor (plano, seção 5.3): validadas por Zod.
 * A validação é preguiçosa por desenho — o build do Next coleta rotas sem
 * banco; o processo só exige env ao atender a primeira requisição.
 */
const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL é obrigatória"),
  BETTER_AUTH_SECRET: z.string().min(16, "Use ao menos 32 bytes aleatórios"),
  /** URL pública da instância (Better Auth base URL e cookies). */
  BETTER_AUTH_URL: z.url().optional(),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cached: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = envSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  });
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Configuração de ambiente inválida — ${detail}`);
  }
  cached = parsed.data;
  return cached;
}

/** Indica se o servidor de auth está configurado neste ambiente. */
export function isAuthConfigured(): boolean {
  return (
    typeof process.env.DATABASE_URL === "string" &&
    process.env.DATABASE_URL.length > 0 &&
    typeof process.env.BETTER_AUTH_SECRET === "string" &&
    process.env.BETTER_AUTH_SECRET.length >= 16
  );
}

/**
 * Raiz dos workspaces locais (Fase 3, runtime fs — ADR-0006). Leitura
 * direta e preguiçosa: não passa pelo getServerEnv() para não exigir
 * segredos de auth onde só os arquivos são necessários.
 */
export function getWorkspacesRoot(): string {
  const value = process.env.WORKSPACES_ROOT?.trim();
  return value && value.length > 0 ? value : ".workspaces";
}
