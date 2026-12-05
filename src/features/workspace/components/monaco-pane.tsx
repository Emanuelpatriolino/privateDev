"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";
import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-2 p-4" aria-hidden>
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    ),
  },
);

export function MonacoPane({ path }: { path: string }) {
  const content = useWorkspaceStore((state) => state.contents[path]);
  const updateContent = useWorkspaceStore((state) => state.updateContent);
  const conflicted = useWorkspaceStore((state) => state.conflict?.path === path);

  return (
    <MonacoEditor
      key={path}
      language="typescript"
      theme="vs-dark"
      value={content ?? ""}
      onChange={(value) => updateContent(path, value ?? "")}
      options={{
        readOnly: conflicted,
        fontSize: 13,
        fontFamily: "var(--font-jetbrains), monospace",
        minimap: { enabled: true, scale: 1 },
        scrollBeyondLastLine: false,
        renderLineHighlight: "all",
        smoothScrolling: true,
        padding: { top: 12 },
        automaticLayout: true,
      }}
    />
  );
}
