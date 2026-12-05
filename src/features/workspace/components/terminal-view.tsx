"use client";

import type { Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";
import { useEffect, useRef } from "react";

import { runCommand } from "@/features/terminal/api/fake-terminal";

const PROMPT = "emanuel@youlinkup:~/youlinkup$ ";

/** xterm apenas exibe; a execução real será docker exec na Fase 4. */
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
          "PrivateDev — workspace ws/emanuel-main (simulação de UI; runtime isolado real na Fase 4)",
        );
        term.write(PROMPT);
      });

      let buffer = "";
      term.onData((data) => {
        if (data === "\r") {
          const command = buffer.trim();
          buffer = "";
          term.write("\r\n");
          if (command) {
            const result = runCommand(command);
            for (const line of result.lines) {
              if (line === "__CLEAR__") {
                term.clear();
                continue;
              }
              term.writeln(line);
            }
            if (result.exitCode !== 0) term.writeln(`exit code ${result.exitCode}`);
          }
          term.write(PROMPT);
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
