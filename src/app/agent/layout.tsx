import { Bot } from "lucide-react";
import Link from "next/link";

export default function AgentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-12 max-w-3xl items-center justify-between px-4">
          <Link
            href="/agent"
            className="inline-flex items-center gap-2 text-sm font-semibold"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-on-accent">
              <Bot className="h-3.5 w-3.5" aria-hidden />
            </span>
            PrivateDev — modo agente
          </Link>
          <span className="text-xs text-muted-foreground">
            ws-agent-claude · branch agent/claude-ana-frontend
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
    </div>
  );
}
