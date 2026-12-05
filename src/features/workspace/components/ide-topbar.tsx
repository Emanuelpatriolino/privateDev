"use client";

import { GitCommitHorizontal, GitMerge, Signal } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";

export function IdeTopbar() {
  const {
    branch,
    syncState,
    dirty,
    saveAll,
  } = useWorkspaceStore();
  const [saveConfirm, setSaveConfirm] = useState(false);
  const [commitOpen, setCommitOpen] = useState(false);
  const [pushConfirm, setPushConfirm] = useState(false);
  const dirtyCount = Object.values(dirty).filter(Boolean).length;

  const doCommit = () => {
    setCommitOpen(false);
    saveAll();
    toast.success(
      `Commit registrado em ${branch} — autoria: Emanuel (Co-authored-by quando houver IA)`,
    );
  };

  return (
    <header className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-3">
      <div className="flex min-w-0 items-center gap-2 text-xs">
        <span className="font-semibold">YouLinkUp</span>
        <span className="text-border">/</span>
        <span className="font-mono text-muted-foreground">{branch}</span>
        <Badge variant={syncState === "synced" ? "success" : "info"}>
          {syncState === "synced" ? "sincronizado" : "2 à frente"}
        </Badge>
        <span className="hidden items-center gap-1 text-[10px] text-success sm:inline-flex">
          <Signal className="h-3 w-3" aria-hidden />
          conectado
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center -space-x-2 md:flex" aria-label="Presença">
          <Avatar name="Emanuel Costa" className="h-6 w-6 ring-2 ring-surface" />
          <Avatar name="Claude" kind="ai" className="h-6 w-6 ring-2 ring-surface" />
          <Avatar name="Gemini" kind="ai" className="h-6 w-6 ring-2 ring-surface" />
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                if (dirtyCount > 0) {
                  setSaveConfirm(true);
                } else {
                  toast.info("Nada para salvar — todos os arquivos estão salvos");
                }
              }}
            >
              Salvar
              {dirtyCount > 0 ? (
                <span className="ml-1 rounded bg-warning/20 px-1 text-[10px] text-warning">
                  {dirtyCount}
                </span>
              ) : null}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Salvar grava no workspace — não é commit nem push (Ctrl+S)
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="sm" variant="secondary" onClick={() => setCommitOpen(true)}>
              <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden />
              Commit
            </Button>
          </TooltipTrigger>
          <TooltipContent>Registra uma versão no Git local</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="sm" onClick={() => setPushConfirm(true)}>
              <GitMerge className="h-3.5 w-3.5" aria-hidden />
              Push
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Envia para o GitHub oficial — com confirmação e permissão
          </TooltipContent>
        </Tooltip>
      </div>

      <ConfirmDialog
        open={saveConfirm}
        onOpenChange={setSaveConfirm}
        title={`Salvar ${dirtyCount} arquivo(s)`}
        description="Salvar grava os arquivos no workspace com concorrência por hash. Isso não cria commit nem envia ao GitHub."
        confirmLabel="Salvar tudo"
        onConfirm={() => {
          saveAll();
          setSaveConfirm(false);
          toast.success("Arquivos salvos no workspace");
        }}
      />

      <ConfirmDialog
        open={commitOpen}
        onOpenChange={setCommitOpen}
        title="Registrar commit"
        description="Sugestão: 'feat: ajusta listagem de links'. Commit local não envia nada ao GitHub."
        confirmLabel="Commitar"
        onConfirm={doCommit}
      />

      <ConfirmDialog
        open={pushConfirm}
        onOpenChange={setPushConfirm}
        title="Push para o GitHub oficial"
        description="Via broker de credenciais (token de instalação, 1 h, restrito ao repositório). Branch protegida permanece negada; para agentes, push pede aprovação humana."
        confirmLabel="Enviar push"
        onConfirm={() => {
          setPushConfirm(false);
          toast.success("Push enviado para github.com/devcoletiva/youlinkup");
        }}
      />

    </header>
  );
}
