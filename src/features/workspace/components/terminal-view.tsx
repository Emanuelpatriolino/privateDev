"use client";

import type { Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";
import { useEffect, useRef } from "react";

import { runCommand } from "@/features/terminal/api/fake-terminal";
import { runWorkspaceCommand } from "@/features/terminal/api/exec";
import { useWorkspaceStore } from "@/features/workspace/store/workspace-store";
import type { ExecResultDto } from "@/shared/contracts/exec";

const PROMPT = "workspace$ ";

type ExecOutcome =
  | { lines: string[]; exitCode: number; clear: boolean }
  | { pending: string };

/** Real via API quando há workspace; seeds mockados no modo demonstração. */
async function runLine(
  workspaceId: string | null,
  command: string,
): Promise<ExecOutcome> {
  if (workspaceId) {
    try {
      const payload = await runWorkspaceCommand(workspaceId, command);
      if ("stdout" in payload) {
        const result = payload as ExecResultDto;
        return {
          clear: false,
          lines: [...result.stdout.split("\n"), ...result.stderr.split("\n")]
            .map((line) => line.replace(/\r$/, ""))
            .filter((line) => line.length > 0),
          exitCode: result.exitCode,
        };
      }
      const message =
        "error" in payload && typeof payload.error === "string"
          ? payload.error
          : "Execução pendente de aprovação.";
      return { pending: message };
    } catch (error) {
      return {
        pending:
          error instanceof Error ? error.message : "Falha na execução.",
      };
    }
  }
  const result = runCommand(command);
  return { lines: result.lines, exitCode: result.exitCode, clear: false };
}

/** xterm apenas exibe; a execução real acontece no runtime da Fase 4. */
export function TerminalView({ sessionId }: { sessionId: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let terminal: Terminal | null = null;
    let disposed = false;
    const onResize = () => window.dispatchEvent(new Event("pd-fit"));

    void (async () => {
      const [{ Terminal: XTerm }, { FitAddon }] = await Promise.all([
        import("@xterm/xterm"),
        import("@xterm/addon-fit"),
      ]);
      if (disposed || !containerRef.current) return;

      const term = new XTerm({
        fontSize: 12,
        cursorBlink: true,
        convertEol: true,
        theme: {
          background: "#0b0f1a",
          foreground: "#e7ebf3",
          cursor: "#8b5cf6",
          selectionBackground: "#8b5cf655",
        },
      });
      const fit = new FitAddon();
      term.loadAddon(fit);
      term.open(containerRef.current);
      fit.fit();
      window.addEventListener("resize", onResize);
      window.addEventListener("pd-fit", fit.fit);

      // Escreve só depois do layout assentar (evita reflow com largura zero).
      requestAnimationFrame(() => {
        fit.fit();
        term.clear();
        term.writeln(
          "PrivateDev — terminal do workspace (execução real via API na Fase 4)",
        );
        term.write(PROMPT);
      });

      let buffer = "";
      term.onData((data) => {
        if (data === "\r") {
          const command = buffer.trim();
          buffer = "";
          term.write("\r\n");
          if (!command) {
            term.write(PROMPT);
            return;
          }
          void (async () => {
            const outcome = await runLine(
              useWorkspaceStore.getState().workspaceId,
              command,
            );
            if ("pending" in outcome) {
              term.writeln(`⏳ ${outcome.pending}`);
            } else {
              for (const line of outcome.lines) {
                if (line === "__CLEAR__") {
                  term.clear();
                  continue;
                }
                term.writeln(line);
              }
              if (outcome.exitCode !== 0) {
                term.writeln(`exit code ${outcome.exitCode}`);
              }
            }
            term.write(PROMPT);
          })();
          return;
        }
        if (data === "\u007f") {
          if (buffer.length > 0) {
            buffer = buffer.slice(0, -1);
            term.write("\b \b");
          }
          return;
        }
        if (data === "\u0003") {
          buffer = "";
          term.write("^C\r\n");
          term.write(PROMPT);
          return;
        }
        if (/^[\x20-\x7e]$/.test(data)) {
          buffer += data;
          term.write(data);
        }
      });

      terminal = term;
    })();

    return () => {
      disposed = true;
      window.removeEventListener("resize", onResize);
      terminal?.dispose();
    };
  }, [sessionId]);

  return <div ref={containerRef} className="h-full w-full px-1 pb-1" />;
}
