"use client";

import { Bot, GitBranch, ShieldBan } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";
import { MEMORY_ENTRIES } from "@/mocks/memory";
import { TASKS } from "@/mocks/tasks";
import { cn } from "@/shared/utils/cn";
import { formatClock, formatRelative } from "@/shared/utils/format";

const LIVE_EVENTS = [
  { provider: "Claude", text: "leu src/lib/db.ts (baseHash conferido)" },
  { provider: "Claude", text: "salvou src/components/metric-card.tsx" },
  { provider: "Gemini", text: "executou npm test — 13/13 passando" },
  { provider: "Claude", text: "solicitou push (aguarda aprovação humana)" },
  { provider: "Gemini", text: "atualizou status da tarefa para revisão" },
];

const TABS = [
  { key: "task", label: "Tarefa" },
  { key: "agents", label: "Agentes" },
  { key: "memory", label: "Memória" },
] as const;

function TaskPanel() {
  const task = TASKS.find((item) => item.status === "in_progress");

  return (
    <div className="space-y-3 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Tarefa atual
      </p>
      {task ? (
        <div className="space-y-2 rounded-lg border border-border bg-background/50 p-3 text-xs">
          <p className="text-sm font-medium leading-5">{task.title}</p>
          <p className="text-muted-foreground">{task.description}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="info">com {task.aiProvider}</Badge>
            <Badge variant="warning">revisão</Badge>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
              <GitBranch className="h-3 w-3" aria-hidden />
              {task.branch}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Este painel muda conforme a tarefa atribuída ao workspace.
          </p>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Nenhuma tarefa atribuída a este workspace.
        </p>
      )}
    </div>
  );
}

function AgentsPanel() {
  const [events, setEvents] = useState(() =>
    LIVE_EVENTS.slice(0, 2).map((event, index) => ({
      ...event,
      at: new Date(Date.now() - (index + 1) * 90_000).toISOString(),
    })),
  );
  const cursor = useRef(2);
  const [revokeOpen, setRevokeOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const next = LIVE_EVENTS[cursor.current % LIVE_EVENTS.length];
      if (!next) return;
      cursor.current += 1;
      setEvents((current) =>
        [{ ...next, at: new Date().toISOString() }, ...current].slice(0, 12),
      );
    }, 12_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-3 py-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Atividade ao vivo
        </p>
        <Badge variant="success" className="animate-pulse">
          2 sessões
        </Badge>
      </div>
      <ol className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 pb-2">
        {events.map((event, index) => (
          <li
            key={`${event.at}-${index}`}
            className={cn(
              "rounded-lg border border-border bg-background/50 p-2.5 text-xs",
              index === 0 && "border-accent/40",
            )}
          >
            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-medium text-info">
                <Bot className="h-3 w-3" aria-hidden />
                {event.provider}
              </span>
              <time>{formatClock(event.at)}</time>
            </div>
            <p className="mt-1 text-muted-foreground">{event.text}</p>
          </li>
        ))}
      </ol>
      <div className="border-t border-border p-3">
        <Button
          variant="danger"
          size="sm"
          className="w-full"
          onClick={() => setRevokeOpen(true)}
        >
          <ShieldBan className="h-3.5 w-3.5" aria-hidden />
          Revogar acessos de IA
        </Button>
      </div>

      <ConfirmDialog
        open={revokeOpen}
        onOpenChange={setRevokeOpen}
        title="Revogar acessos de IA deste workspace"
        description="As sessões encerram imediatamente. O trabalho salvo permanece; pushes pendentes continuam exigindo aprovação humana."
        confirmLabel="Revogar agora"
        variant="danger"
        onConfirm={() => {
          setRevokeOpen(false);
          toast.error("Sessões de IA encerradas (simulação)");
        }}
      />
    </div>
  );
}

function MemoryPanel() {
  const recent = MEMORY_ENTRIES.slice(0, 3);

  return (
    <div className="space-y-2 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Memória do projeto
      </p>
      {recent.map((entry) => (
        <div
          key={entry.id}
          className="rounded-lg border border-border bg-background/50 p-2.5 text-xs"
        >
          <p className="font-medium">{entry.title}</p>
          <p className="mt-1 line-clamp-2 text-muted-foreground">{entry.body}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">
            {entry.author.name} · {formatRelative(entry.createdAt)}
          </p>
        </div>
      ))}
    </div>
  );
}

export function RightPanel() {
  const rightTab = useWorkspaceStore((state) => state.rightTab);
  const setRightTab = useWorkspaceStore((state) => state.setRightTab);

  return (
    <aside
      aria-label="Painel direito"
      className="hidden h-full min-w-0 border-l border-border bg-surface lg:flex lg:flex-col"
    >
      <div className="flex shrink-0 items-center gap-1 border-b border-border px-2 py-1.5">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setRightTab(tab.key)}
            className={cn(
              "rounded-md px-2.5 py-1 text-[11px] transition-colors",
              rightTab === tab.key
                ? "bg-accent-soft text-accent"
                : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {rightTab === "task" ? <TaskPanel /> : null}
        {rightTab === "agents" ? <AgentsPanel /> : null}
        {rightTab === "memory" ? <MemoryPanel /> : null}
      </div>
    </aside>
  );
}
