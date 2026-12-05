import "server-only";

import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getServerEnv } from "@/server/config/env";

/**
 * Cliente Prisma (ADR-0007): único ponto do código que importa o cliente
 * gerado. A criação é preguiçosa — o build coleta rotas sem banco e o
 * adaptador só conecta na primeira consulta.
 */
let client: PrismaClient | null = null;

export function getPrisma(): PrismaClient {
  if (client) return client;
  const env = getServerEnv();
  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
  client = new PrismaClient({ adapter });
  return client;
}

/** Fecha conexões (usado em encerramento gracioso e testes de integração). */
export async function disconnectPrisma(): Promise<void> {
  if (!client) return;
  await client.$disconnect();
  client = null;
}
