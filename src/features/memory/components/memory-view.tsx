"use client";

import { BrainCircuit, Download, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ActorChip } from "@/components/common/actor-chip";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/feedback/empty-state";
import { Input } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { useMemory } from "@/features/memory/api/use-memory";
import { MEMORY_TYPE_META } from "@/shared/constants";
import type { MemoryEntry, MemoryType } from "@/shared/types/domain";
import { formatDate } from "@/shared/utils/format";

const TYPE_FILTERS = Object.keys(MEMORY_TYPE_META) as MemoryType[];

const TYPE_VARIANT = {
  decision: "accent",
  convention: "info",
  bug: "danger",
  audit: "warning",
  test: "success",
  next_step: "neutral",
} as const;

function MemoryCard({ entry }: { entry: MemoryEntry }) {
  return (
    <Card>
      <CardContent className="space-y-2 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={TYPE_VARIANT[entry.type]}>
            {MEMORY_TYPE_META[entry.type].label}
          </Badge>
          {entry.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
          <span className="ml-auto text-[11px] text-muted-foreground">
            {formatDate(entry.createdAt)}
          </span>
        </div>
        <h3 className="text-sm font-medium">{entry.title}</h3>
        <p className="text-xs leading-5 text-muted-foreground">{entry.body}</p>
        <ActorChip actor={entry.author} size="sm" showDelegator />
      </CardContent>
    </Card>
  );
}

export function MemoryView({ projectId }: { projectId: string }) {
  const { data: entries } = useMemory(projectId);
  const [filter, setFilter] = useState<string>("all");
  const [term, setTerm] = useState("");

  const filtered = useMemo(() => {
    return (entries ?? []).filter((entry) => {
      const matchesType = filter === "all" || entry.type === filter;
      const matchesTerm =
        !term.trim() ||
        `${entry.title} ${entry.body} ${entry.tags.join(" ")}`
          .toLowerCase()
          .includes(term.trim().toLowerCase());
      return matchesType && matchesTerm;
    });
  }, [entries, filter, term]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Memória técnica"
        description="O conhecimento pertence ao projeto, não à conversa de uma IA. Uma segunda IA continua o trabalho só com este contexto."
        actions={
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              toast.success(
                "Exportado como AGENTS.md + CONTEXT.md (simulação)",
              )
            }
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            Exportar AGENTS/CONTEXT
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs.Root value={filter} onValueChange={setFilter}>
          <Tabs.List>
            <Tabs.Trigger value="all">Tudo</Tabs.Trigger>
            {TYPE_FILTERS.map((type) => (
              <Tabs.Trigger key={type} value={type}>
                {MEMORY_TYPE_META[type].label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs.Root>
        <div className="relative sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Buscar na memória..."
            className="pl-8"
            aria-label="Buscar na memória"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BrainCircuit}
          title="Nada encontrado"
          description="Registre decisões, convenções, bugs e auditorias — elas ficam disponíveis para qualquer IA ou pessoa que assuma o trabalho."
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((entry) => (
            <MemoryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
