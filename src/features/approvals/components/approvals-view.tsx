"use client";

import { Check, Clock, ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ActorChip } from "@/components/common/actor-chip";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { useApprovals } from "@/features/approvals/api/use-approvals";
import { formatDate } from "@/shared/utils/format";
import type { Approval, ApprovalStatus } from "@/shared/types/domain";

const STATUS_META: Record<
  ApprovalStatus,
  { label: string; variant: "warning" | "success" | "danger" | "neutral" }
> = {
  pending: { label: "Pendente", variant: "warning" },
  approved: { label: "Aprovada", variant: "success" },
  denied: { label: "Negada", variant: "danger" },
  expired: { label: "Expirada", variant: "neutral" },
};

function ApprovalCard({
  approval,
  onDecide,
}: {
  approval: Approval;
  onDecide: (id: string, decision: "approved" | "denied") => void;
}) {
  const meta = STATUS_META[approval.status];
  const pending = approval.status === "pending";

  return (
    <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">
            {approval.id}
          </span>
          <Badge variant={meta.variant}>{meta.label}</Badge>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <Clock className="h-3 w-3" aria-hidden />
          expira {formatDate(approval.expiresAt)}
        </span>
      </div>

      <p className="text-sm">{approval.summary}</p>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-muted-foreground">
        <ActorChip actor={approval.requester} size="sm" showDelegator />
        <span>workspace {approval.workspace}</span>
        {approval.branch ? (
          <span className="font-mono">{approval.branch}</span>
        ) : null}
        {approval.task ? <span>tarefa: {approval.task}</span> : null}
      </div>

      {pending ? (
        <div className="flex items-center gap-2 pt-1">
          <Button size="sm" onClick={() => onDecide(approval.id, "approved")}>
            <Check className="h-3.5 w-3.5" aria-hidden />
            Aprovar
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => onDecide(approval.id, "denied")}
          >
            <X className="h-3.5 w-3.5" aria-hidden />
            Negar
          </Button>
          <span className="text-[11px] text-muted-foreground">
            Decisão registrada na auditoria com o ator completo.
          </span>
        </div>
      ) : null}
      {approval.decidedBy ? (
        <p className="text-[11px] text-muted-foreground">
          Decidida por {approval.decidedBy.name} em{" "}
          {formatDate(approval.decidedAt ?? approval.requestedAt)}.
        </p>
      ) : null}
    </div>
  );
}

const DecideDialog = ({
  toDecide,
  onClose,
  onConfirm,
}: {
  toDecide: { id: string; decision: "approved" | "denied" } | null;
  onClose: () => void;
  onConfirm: () => void;
}) => {
  const approved = toDecide?.decision === "approved";
  return (
    <ConfirmDialog
      open={toDecide !== null}
      onOpenChange={onClose}
      title={approved ? "Aprovar operação" : "Negar operação"}
      description={
        approved
          ? "A operação será executada com as credenciais do broker, restritas ao repositório e à branch do agente."
          : "O agente receberá a negação e não poderá repetir a operação nesta sessão."
      }
      confirmLabel={approved ? "Aprovar" : "Negar"}
      variant={approved ? "primary" : "danger"}
      onConfirm={onConfirm}
    />
  );
};

export function ApprovalList({
  approvals,
  compact = false,
}: {
  approvals: Approval[];
  compact?: boolean | undefined;
}) {
  const [local, setLocal] = useState<Approval[] | null>(null);
  const [toDecide, setToDecide] = useState<
    { id: string; decision: "approved" | "denied" } | null
  >(null);

  const list = local ?? approvals;

  const decide = () => {
    if (!toDecide) return;
    setLocal(
      list.map((approval) =>
        approval.id === toDecide.id
          ? { ...approval, status: toDecide.decision }
          : approval,
      ),
    );
    toast.success(
      toDecide.decision === "approved"
        ? "Aprovação registrada — o push foi liberado para a branch do agente"
        : "Operação negada — o agente foi notificado",
    );
    setToDecide(null);
  };

  if (list.length === 0) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Nenhuma aprovação pendente"
        description="Push de IA, comandos com rede externa e escrita no workspace do dono aparecem aqui com resumo legível."
      />
    );
  }

  return (
    <>
      <div className={compact ? "space-y-2" : "space-y-3"}>
        {list.map((approval) => (
          <ApprovalCard
            key={approval.id}
            approval={approval}
            onDecide={(id, decision) => setToDecide({ id, decision })}
          />
        ))}
      </div>
      <DecideDialog
        toDecide={toDecide}
        onClose={() => setToDecide(null)}
        onConfirm={decide}
      />
    </>
  );
}

export function ApprovalsView({ projectId }: { projectId: string }) {
  const { data: approvals } = useApprovals(projectId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Aprovações"
        description="Quando a política manda pedir, a operação fica pendente com resumo legível: o quê, onde, quem e de qual tarefa. Aprovações expiram."
      />
      <ApprovalList approvals={approvals ?? []} />
    </div>
  );
}
