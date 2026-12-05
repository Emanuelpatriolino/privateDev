"use client";

export interface CommandResult {
  exitCode: number;
  lines: string[];
}

type Handler = (args: string[]) => CommandResult;

function gitStatus(): CommandResult {
  return {
    exitCode: 0,
    lines: [
      "On branch ws/emanuel-main",
      "Your branch is ahead of 'origin/main' by 2 commits.",
      "",
      "Changes not staged for commit:",
      "  modified:   src/lib/db.ts",
      "",
      "Untracked files:",
      "  src/components/metric-card.tsx",
    ],
  };
}

const HANDLERS: Record<string, Handler> = {
  "git status": () => gitStatus(),
  "git add .": () => ({
    exitCode: 0,
    lines: ["2 arquivos preparados para commit."],
  }),
  "npm install": () => ({
    exitCode: 0,
    lines: ["added 412 packages in 8s", "run `npm audit` for details."],
  }),
  "npm run build": () => ({
    exitCode: 0,
    lines: [
      "▲ Next.js 16.5.0",
      "✓ Compiled successfully in 4.2s",
      "✓ Generating static pages (8/8)",
      "Route (app)                Size     First Load JS",
      "┌ ○ /                      2.1 kB          96 kB",
      "└ ƒ /api/links             0 B                0 B",
    ],
  }),
  "npm test": () => ({
    exitCode: 0,
    lines: [
      "PASS  tests/links.test.ts",
      "  slugify",
      "    ✓ normaliza acentos (3 ms)",
      "  shorten",
      "    ✓ gera código de 6 caracteres",
      "",
      "Tests: 13 passed, 13 total",
    ],
  }),
  echo: (args) => ({ exitCode: 0, lines: [args.join(" ") || ""] }),
  ls: () => ({
    exitCode: 0,
    lines: ["README.md  package.json  src  tests"],
  }),
  clear: () => ({ exitCode: 0, lines: ["__CLEAR__"] }),
};


function commitResult(trimmed: string): CommandResult | null {
  if (!trimmed.startsWith("git commit")) return null;
  const message = trimmed.match(/-m\s+(?:"([^"]+)"|'([^']+)'|(\S+))/);
  const msg = message?.[1] ?? message?.[2] ?? message?.[3] ?? "sem mensagem";
  return {
    exitCode: 0,
    lines: [`[ws/emanuel-main 4a5b6c7] ${msg}`, " 2 files changed"],
  };
}

function catResult(trimmed: string): CommandResult | null {
  if (!trimmed.startsWith("cat ")) return null;
  const path = trimmed.slice(4).trim();
  return {
    exitCode: 0,
    lines: [`— conteúdo de ${path} exibido pela IDE nesta simulação —`],
  };
}

function gitResult(trimmed: string): CommandResult | null {
  const commit = commitResult(trimmed);
  if (commit) return commit;
  const cat = catResult(trimmed);
  if (cat) return cat;
  if (trimmed.startsWith("git push")) {
    return {
      exitCode: 0,
      lines: [
        "Enumerating objects: 5, done.",
        "Writing objects: 100% (3/3), done.",
        "To github.com:devcoletiva/youlinkup.git",
        "   9d0e1fa..4a5b6c7  ws/emanuel-main -> ws/emanuel-main",
      ],
    };
  }
  if (trimmed === "git status") return gitStatus();
  if (trimmed === "git add .") {
    return { exitCode: 0, lines: ["2 arquivos preparados para commit."] };
  }
  return null;
}

export function runCommand(input: string): CommandResult {
  const trimmed = input.trim();
  if (!trimmed) return { exitCode: 0, lines: [] };
  if (trimmed === "clear") return { exitCode: 0, lines: ["__CLEAR__"] };
  const gitHandled = gitResult(trimmed);
  if (gitHandled) return gitHandled;
  const handler = HANDLERS[trimmed];
  if (handler) return handler([]);
  return {
    exitCode: 127,
    lines: [`zsh: command not found: ${trimmed.split(" ")[0] ?? ""}`],
  };
}

export const SUGGESTED_COMMANDS = [
  "git status",
  "npm run build",
  "npm test",
  "git commit -m \"feat: ajusta listagem\"",
  "git push",
  "npm install",
];
