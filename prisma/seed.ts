/**
 * Seed da Fase 1 (seção 9 do plano): conteúdo de exemplo espelhando
 * src/mocks — projeto YouLinkUp com a equipe do exemplo (Emanuel com
 * ChatGPT, Claude no frontend, Gemini nos testes, DeepSeek na auditoria).
 * Executar: `npx prisma db seed` (requer DATABASE_URL e migrate aplicado).
 */
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL não definida — informe a conexão do Postgres.");
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

interface SeedUser {
  id: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "developer" | "reviewer" | "viewer";
}

const USERS: SeedUser[] = [
  { id: "user-emanuel", name: "Emanuel Costa", email: "emanuel@devcoletiva.dev", role: "owner" },
  { id: "user-ana", name: "Ana Ribeiro", email: "ana@devcoletiva.dev", role: "admin" },
  { id: "user-rafael", name: "Rafael Lima", email: "rafael@devcoletiva.dev", role: "developer" },
  { id: "user-bruno", name: "Bruno Tavares", email: "bruno@devcoletiva.dev", role: "reviewer" },
];

const PROJECTS = [
  {
    slug: "youlinkup",
    name: "YouLinkUp",
    description: "Plataforma de links personalizados: bio link, encurtador e painel de métricas.",
  },
  {
    slug: "bot-atendimento",
    name: "Bot de Atendimento",
    description: "Bot de WhatsApp com fila de atendimento e resumos por IA.",
  },
  {
    slug: "site-institucional",
    name: "Site Institucional",
    description: "Site público da DevColetiva com blog e páginas de serviços.",
  },
];

const AUDIT_SEED = [
  { action: "organization.created", target: "devcoletiva", actorId: "user-emanuel", actorName: "Emanuel Costa" },
  { action: "member.invited", target: "ana@devcoletiva.dev (admin)", actorId: "user-emanuel", actorName: "Emanuel Costa" },
  { action: "project.created", target: "YouLinkUp (youlinkup)", actorId: "user-emanuel", actorName: "Emanuel Costa" },
];

async function main() {
  console.log("Seed da Fase 1: DevColetiva + YouLinkUp");

  const org = await prisma.organization.upsert({
    where: { slug: "devcoletiva" },
    update: {},
    create: { id: "org-devcoletiva", name: "DevColetiva", slug: "devcoletiva" },
  });

  for (const user of USERS) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: true,
      },
    });
    await prisma.membership.upsert({
      where: { orgId_userId: { orgId: org.id, userId: user.id } },
      update: { role: user.role },
      create: { orgId: org.id, userId: user.id, role: user.role },
    });
  }

  for (const project of PROJECTS) {
    await prisma.project.upsert({
      where: { orgId_slug: { orgId: org.id, slug: project.slug } },
      update: {},
      create: { orgId: org.id, ...project },
    });
  }

  for (const [index, event] of AUDIT_SEED.entries()) {
    const exists = await prisma.auditEvent.findFirst({
      where: { orgId: org.id, action: event.action, target: event.target },
    });
    if (!exists) {
      await prisma.auditEvent.create({
        data: {
          orgId: org.id,
          actorKind: "human",
          actorId: event.actorId,
          actorName: event.actorName,
          action: event.action,
          target: event.target,
          createdAt: new Date(Date.now() - (AUDIT_SEED.length - index) * 60_000),
        },
      });
    }
  }

  console.log(
    `Pronto: ${org.name} com ${USERS.length} membros, ${PROJECTS.length} projetos e auditoria inicial.`,
  );
}

main()
  .catch((error) => {
    console.error("Seed falhou:", error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
