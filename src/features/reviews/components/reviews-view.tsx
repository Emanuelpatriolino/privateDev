"use client";

import { CheckCircle2, CircleDashed, CircleX, Loader2, GitPullRequestArrow, Rocket } from "lucide-react";
import { toast } from "sonner";

import { ActorChip } from "@/components/common/actor-chip";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/empty-state";
import { usePullRequests } from "@/features/reviews/api/use-reviews";
import { formatDate } from "@/shared/utils/format";

const CHECK_ICON = {
  success: { icon: CheckCircle2, className: "text-success" },
  failed: { icon: CircleX, className: "text-danger" },
  running: { icon: Loader2, className: "text-info" },
  queued: { icon: CircleDashed, className: "text-muted-foreground" },
} as const;

export function ReviewsView({ projectId }: { projectId: string }) {
  const { data: pullRequests } = usePullRequests(projectId);
  const open = (pullRequests ?? []).filter((pr) => pr.state === "open");
  const closed = (pullRequests ?? []).filter((pr) => pr.state !== "open");

  const renderCard = (pr: (typeof open)[number]) => (
    <Card key={pr.id}>
      <CardContent className="space-y-3 pt-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-medium">
              <span className="text-muted-foreground">#{pr.number}</span>{" "}
              {pr.title}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
              <GitPullRequestArrow className="h-3 w-3" aria-hidden />
              <span className="font-mono">{pr.branch}</span> →{" "}
              <span className="font-mono">{pr.targetBranch}</span>
              <span>· {pr.comments} comentários</span>
              <span>· {formatDate(pr.createdAt)}</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {pr.state === "open" ? (
              <Badge variant="info">aberto</Badge>
            ) : (
              <Badge variant="success">mesclado</Badge>
            )}
            <Badge
              variant={
                pr.ciStatus === "passed"
                  ? "success"
                  : pr.ciStatus === "failed"
                    ? "danger"
                    : "info"
              }
            >
              CI {pr.ciStatus}
            </Badge>
            {pr.deployStatus !== "none" ? (
              <Badge variant={pr.deployStatus === "deployed" ? "success" : "info"}>
                <Rocket className="h-3 w-3" aria-hidden />
                {pr.deployStatus}
              </Badge>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <ActorChip actor={pr.author} size="sm" showDelegator />
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              {pr.checks.map((check) => {
                const meta = CHECK_ICON[check.state];
                return (
                  <span key={check.name} className="inline-flex items-center gap-1">
                    <meta.icon className={`h-3 w-3 ${meta.className}`} aria-hidden />
                    {check.name}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => toast.info("Diff completo via API do GitHub (Fase 4)")}
            >
              Ver diff
            </Button>
            <button
              type="button"
              className={buttonVariants("primary", "sm")}
              onClick={() =>
                toast.success(
                  "Aprovação registrada conforme seu papel (simulação) — merge só por Owner/Admin",
                )
              }
            >
              Aprovar revisão
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Revisões"
        description="Espelho dos PRs do GitHub. Merge e branches protegidas nunca são aprovados por IA — papel humano obrigatório."
      />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Abertos ({open.length})</h2>
        {open.length === 0 ? (
          <EmptyState
            icon={GitPullRequestArrow}
            title="Nenhum PR aberto"
            description="Agentes e pessoas abrem PRs por aqui quando terminam uma tarefa."
          />
        ) : (
          <div className="space-y-3">{open.map(renderCard)}</div>
        )}
      </section>

      {closed.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">Histórico ({closed.length})</h2>
          <div className="space-y-3">{closed.map(renderCard)}</div>
        </section>
      ) : null}
    </div>
  );
}
