import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { getServerEnv } from "@/server/config/env";
import { getPrisma } from "@/server/infra/db/client";

/**
 * Better Auth (ADR-0010): autenticação — e-mail/senha agora, GitHub OAuth
 * na Fase 2. Organizações e papéis são domínio próprio (Membership), não
 * o plugin de organização: isolamento por orgId fica sob nosso controle.
 * A criação é preguiçosa para o build não exigir segredos.
 */
function createAuthInstance() {
  const env = getServerEnv();
  return betterAuth({
    database: prismaAdapter(getPrisma(), { provider: "postgresql" }),
    emailAndPassword: { enabled: true },
    ...(env.BETTER_AUTH_URL ? { baseURL: env.BETTER_AUTH_URL } : {}),
  });
}

let instance: ReturnType<typeof createAuthInstance> | null = null;

export function getAuth() {
  if (!instance) {
    instance = createAuthInstance();
  }
  return instance;
}
