"use client";

import { CircleX, Plus, ScrollText, SquareTerminal, X, CircleCheck } from "lucide-react";
import { useState } from "react";

import { TerminalView } from "@/features/workspace/components/terminal-view";
import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";
import { cn } from "@/shared/utils/cn";

const TABS = [
  { key: "terminal", label: "Terminal", icon: SquareTerminal },
  { key: "problems", label: "Problemas", icon: CircleX },
  { key: "output", label: "Saída", icon: ScrollText },
  { key: "tests", label: "Testes", icon: CircleCheck },
] as const;

const PROBLEMS = [
  {
    file: "src/lib/db.ts",
    line: 12,
    message: "expiresAt pode ser nulo — confirme o tratamento no card de expiração",
    level: "aviso",
  },
  {
    file: "tests/links.test.ts",
    line: 3,
    message: "Suite passou, mas cobre 82% — falha no limite de links por usuário",
    level: "info",
  },
];

const OUTPUT_LINES = [
  "[12:01:03] provisionamento do workspace concluído (FakeRuntime)",
  "[12:01:05] git clone --branch ws/emanuel-main … ok",
  "[12:01:06] npm install — 412 pacotes",
  "[15:12:04] Claude (Ana) salvou src/app/(app)/painel/page.tsx",
  "[15:15:01] Claude (Ana) solicitou push — aguardando aprovação (AP-1042)",
];

const ProblemsView = () => (
  <ul className="space-y-1 p-2">
    {PROBLEMS.map((problem) => (
      <li
        key={`${problem.file}-${problem.line}`}
        className="flex items-start gap-2 rounded p-1.5 hover:bg-surface-2"
      >
        <CircleX
          className={cn(
            "mt-0.5 h-3.5 w-3.5 shrink-0",
            problem.level === "aviso" ? "text-warning" : "text-info",
          )}
          aria-hidden
        />
        <span>
          <span className="font-sans">{problem.message}</span>
          <span className="ml-2 text-muted-foreground">
            {problem.file}:{problem.line}
          </span>
        </span>
      </li>
    ))}
  </ul>
);

const OutputView = () => (
  <div className="space-y-0.5 p-2 text-muted-foreground">
    {OUTPUT_LINES.map((line) => (
      <p key={line}>{line}</p>
    ))}
  </div>
);

const TestsView = () => (
  <div className="p-3 font-sans text-xs text-muted-foreground">
    <p className="text-foreground">
      <span className="text-success">13 passando</span> · 0 falhando ·
      cobertura 82%
    </p>
    <p className="mt-1">
      Suite: tests/links.test.ts (slugify, shorten, expiração) — executada por
      Gemini na branch agent/gemini-rafael-tests.
    </p>
  </div>
);

export function BottomPanel() {
  const bottomTab = useWorkspaceStore((state) => state.bottomTab);
  const setBottomTab = useWorkspaceStore((state) => state.setBottomTab);
  const toggleBottom = useWorkspaceStore((state) => state.toggleBottom);
  const [sessions, setSessions] = useState(["sh-1"]);

  const addSession = () => {
    setSessions((current) => [...current, `sh-${current.length + 1}`]);
    setBottomTab("terminal");
  };

  return (
    <section
      aria-label="Painel inferior"
      className="flex h-full min-h-0 flex-col border-t border-border bg-surface"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-border px-2">
        <div className="flex items-center gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setBottomTab(tab.key)}
              className={cn(
                "flex items-center gap-1.5 border-b-2 px-2.5 py-1.5 text-[11px] transition-colors",
                bottomTab === tab.key
                  ? "border-accent text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <tab.icon className="h-3.5 w-3.5" aria-hidden />
              {tab.label}
              {tab.key === "problems" ? (
                <span className="rounded bg-danger/20 px-1 text-[9px] text-danger">
                  {PROBLEMS.length}
                </span>
              ) : null}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {bottomTab === "terminal" ? (
            <>
              {sessions.map((session, index) => (
                <span
                  key={session}
                  className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                >
                  {session}
                  {index > 0 ? (
                    <button
                      type="button"
                      aria-label={`Encerrar ${session}`}
                      className="ml-1 text-muted-foreground hover:text-danger"
                      onClick={() =>
                        setSessions((current) =>
                          current.filter((item) => item !== session),
                        )
                      }
                    >
                      <X className="inline h-2.5 w-2.5" aria-hidden />
                    </button>
                  ) : null}
                </span>
              ))}
              <button
                type="button"
                onClick={addSession}
                aria-label="Nova sessão de terminal"
                className="rounded p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden />
              </button>
            </>
          ) : null}
          <button
            type="button"
            onClick={toggleBottom}
            aria-label="Fechar painel inferior"
            className="rounded p-1.5 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden font-mono text-xs">
        {bottomTab === "terminal" ? (
          sessions.length > 0 ? (
            <TerminalView
              key={sessions[sessions.length - 1] ?? "sh-1"}
              sessionId={sessions[sessions.length - 1] ?? "sh-1"}
            />
          ) : (
            <p className="p-3 text-muted-foreground">
              Todas as sessões foram encerradas. Abra uma nova com +.
            </p>
          )
        ) : null}
        {bottomTab === "problems" ? <ProblemsView /> : null}
        {bottomTab === "output" ? <OutputView /> : null}
        {bottomTab === "tests" ? <TestsView /> : null}
      </div>
    </section>
  );
}
