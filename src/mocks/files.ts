import type { FileNode } from "@/shared/types/core";

export interface MockFileContent {
  content: string;
  baseHash: string;
}

const README = `# YouLinkUp

Plataforma de links personalizados: bio link, encurtador e painel de métricas.

## Stack

- Next.js 16 (App Router)
- TypeScript estrito
- Tailwind CSS 4

## Desenvolvimento

\`\`\`bash
npm install
npm run dev
\`\`\`
`;

const PAGE = `import { LinkCard } from "@/components/link-card";
import { listLinks } from "@/lib/db";

export default async function Home() {
  const links = await listLinks("emanuel");

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-bold">@emanuel</h1>
      <section className="mt-6 space-y-3">
        {links.map((link) => (
          <LinkCard key={link.id} link={link} />
        ))}
      </section>
    </main>
  );
}
`;

const LINKS_ROUTE = `import { NextResponse } from "next/server";
import { createLink, listLinks } from "@/lib/db";

export async function GET(request: Request) {
  const owner = new URL(request.url).searchParams.get("owner") ?? "";
  return NextResponse.json(await listLinks(owner));
}

export async function POST(request: Request) {
  const body = await request.json();
  const link = await createLink(body);
  return NextResponse.json(link, { status: 201 });
}
`;

const LINK_CARD = `interface LinkCardProps {
  link: { id: string; title: string; url: string; clicks: number };
}

export function LinkCard({ link }: LinkCardProps) {
  return (
    <a
      href={link.url}
      className="block rounded-lg border p-4 transition hover:bg-surface-2"
    >
      <span className="font-medium">{link.title}</span>
      <span className="ml-2 text-sm text-muted-foreground">
        {link.clicks} cliques
      </span>
    </a>
  );
}
`;

const DB = `import { db } from "./client";

export interface Link {
  id: string;
  owner: string;
  title: string;
  url: string;
  slug: string;
  clicks: number;
  expiresAt: Date | null;
}

export async function listLinks(owner: string): Promise<Link[]> {
  return db.link.findMany({ where: { owner }, orderBy: { clicks: "desc" } });
}

export async function createLink(input: Omit<Link, "id" | "clicks">) {
  return db.link.create({ data: input });
}
`;

const AUTH = `import { betterAuth } from "better-auth";

export const auth = betterAuth({
  emailAndPassword: { enabled: true },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
    },
  },
});
`;

const TESTS = `import { describe, expect, it } from "vitest";

import { shorten, slugify } from "@/lib/links";

describe("slugify", () => {
  it("normaliza acentos", () => {
    expect(slugify("Configuração de Áudio")).toBe("configuracao-de-audio");
  });
});

describe("shorten", () => {
  it("gera código de 6 caracteres", () => {
    expect(shorten("https://youlink.up/abc")).toHaveLength(6);
  });
});
`;

const ENV_EXAMPLE = `DATABASE_URL=postgres://localhost:5432/youlinkup
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
PAGARME_WEBHOOK_SECRET=
`;

export const FILE_CONTENTS: Record<string, MockFileContent> = {
  "README.md": { content: README, baseHash: "h1-readme" },
  "package.json": {
    content: '{\n  "name": "youlinkup",\n  "private": true\n}\n',
    baseHash: "h1-package",
  },
  ".env.example": { content: ENV_EXAMPLE, baseHash: "h1-env" },
  "src/app/page.tsx": { content: PAGE, baseHash: "h1-page" },
  "src/app/api/links/route.ts": { content: LINKS_ROUTE, baseHash: "h1-links" },
  "src/components/link-card.tsx": {
    content: LINK_CARD,
    baseHash: "h1-card",
  },
  "src/lib/db.ts": { content: DB, baseHash: "h1-db" },
  "src/lib/auth.ts": { content: AUTH, baseHash: "h1-auth" },
  "tests/links.test.ts": { content: TESTS, baseHash: "h1-tests" },
};

export const FILE_TREE: FileNode[] = [
  { path: "README.md", name: "README.md", type: "file" },
  { path: "package.json", name: "package.json", type: "file" },
  { path: ".env.example", name: ".env.example", type: "file" },
  {
    path: "src",
    name: "src",
    type: "dir",
    children: [
      {
        path: "src/app",
        name: "app",
        type: "dir",
        children: [
          { path: "src/app/page.tsx", name: "page.tsx", type: "file" },
          {
            path: "src/app/api",
            name: "api",
            type: "dir",
            children: [
              {
                path: "src/app/api/links",
                name: "links",
                type: "dir",
                children: [
                  {
                    path: "src/app/api/links/route.ts",
                    name: "route.ts",
                    type: "file",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        path: "src/components",
        name: "components",
        type: "dir",
        children: [
          {
            path: "src/components/link-card.tsx",
            name: "link-card.tsx",
            type: "file",
          },
        ],
      },
      {
        path: "src/lib",
        name: "lib",
        type: "dir",
        children: [
          { path: "src/lib/db.ts", name: "db.ts", type: "file" },
          { path: "src/lib/auth.ts", name: "auth.ts", type: "file" },
        ],
      },
    ],
  },
  {
    path: "tests",
    name: "tests",
    type: "dir",
    children: [
      { path: "tests/links.test.ts", name: "links.test.ts", type: "file" },
    ],
  },
];

export function flattenFiles(nodes: FileNode[], acc: FileNode[] = []): FileNode[] {
  for (const node of nodes) {
    acc.push(node);
    if (node.children) flattenFiles(node.children, acc);
  }
  return acc;
}
