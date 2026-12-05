import { File as FileIcon, FolderClosed } from "lucide-react";
import Link from "next/link";

import { flattenFiles, FILE_TREE } from "@/mocks/files";
import { cn } from "@/shared/utils/cn";

export function AgentFileList() {
  const files = flattenFiles(FILE_TREE).filter((node) => node.type === "file");

  return (
    <div className="space-y-3">
      <h1 className="text-lg font-semibold tracking-tight">
        Arquivos do workspace
      </h1>
      <p className="text-sm text-muted-foreground">
        Lista completa como links. A versão em texto puro de cada arquivo fica
        em <span className="font-mono text-xs">/agent/raw/...</span>
      </p>
      <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {files.map((file) => (
          <li
            key={file.path}
            className={cn(
              "flex items-center justify-between gap-3 bg-surface px-4 py-2.5",
            )}
          >
            <span className="inline-flex min-w-0 items-center gap-2 text-sm">
              {file.type === "dir" ? (
                <FolderClosed className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              ) : (
                <FileIcon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              )}
              <span className="truncate font-mono text-xs">{file.path}</span>
            </span>
            <span className="flex shrink-0 gap-2 text-xs">
              <Link
                href={`/agent/raw/${file.path}`}
                className="text-muted-foreground hover:text-foreground hover:underline"
              >
                raw
              </Link>
              <Link
                href={`/agent/files/edit/${file.path}`}
                className="font-medium text-accent hover:underline"
              >
                editar
              </Link>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
