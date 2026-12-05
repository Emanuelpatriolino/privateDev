"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { readFile, saveFile } from "@/features/workspace/api/file-store";
import { formatClock } from "@/shared/utils/format";

export function AgentEditForm({ path }: { path: string }) {
  const record = readFile(path);
  const [content, setContent] = useState(record?.content ?? "");
  const [baseHash, setBaseHash] = useState(record?.baseHash ?? "");
  const [status, setStatus] = useState<string>(
    record ? `Hash base atual: ${record.baseHash}` : "Arquivo não encontrado.",
  );
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const onSave = () => {
    const result = saveFile(path, content, baseHash);
    if (result.ok) {
      setBaseHash(result.baseHash);
      setDirty(false);
      setSavedAt(new Date().toISOString());
      setStatus(`Salvo às ${formatClock(new Date().toISOString())}.`);
    } else {
      setStatus(
        "Conflito: o arquivo mudou depois da sua leitura. Recarregue antes de salvar.",
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            Editar arquivo
          </h1>
          <p className="font-mono text-xs text-muted-foreground">{path}</p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/agent/raw/${path}`}
            className="rounded-md border border-border px-3 py-2 text-sm hover:bg-surface-2"
          >
            Ver raw
          </Link>
          <Link
            href="/agent/files"
            className="rounded-md border border-border px-3 py-2 text-sm hover:bg-surface-2"
          >
            Voltar à lista
          </Link>
        </div>
      </div>

      <Textarea
        value={content}
        onChange={(event) => {
          setContent(event.target.value);
          setDirty(true);
        }}
        className="min-h-80 font-mono text-xs"
        aria-label={`Conteúdo de ${path}`}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={onSave}>Salvar</Button>
        <p
          role="status"
          className="text-sm text-muted-foreground"
          aria-live="polite"
        >
          {status}
          {savedAt && !dirty
            ? ` (confirmado às ${formatClock(savedAt)})`
            : ""}
          {dirty && savedAt ? " — alterações não salvas" : ""}
        </p>
      </div>
    </div>
  );
}
