"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SUGGESTED_COMMANDS, runCommand } from "@/features/terminal/api/fake-terminal";

interface HistoryItem {
  command: string;
  exitCode: number;
  lines: string[];
}

export function AgentTerminalForm() {
  const [command, setCommand] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [running, setRunning] = useState(false);

  const onExecute = () => {
    if (!command.trim()) return;
    setRunning(true);
    const result = runCommand(command);
    setHistory((current) =>
      [...current, { command, exitCode: result.exitCode, lines: result.lines }].slice(-10),
    );
    setCommand("");
    setRunning(false);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold tracking-tight">Terminal</h1>
      <p className="text-sm text-muted-foreground">
        Um comando por vez, com timeout e limites. A saída aparece em texto
        puro, com código de saída.
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onExecute();
        }}
        className="flex gap-2"
      >
        <Input
          value={command}
          onChange={(event) => setCommand(event.target.value)}
          placeholder="ex.: npm test"
          aria-label="Comando"
          className="font-mono text-xs"
        />
        <Button type="submit" disabled={running}>
          Executar
        </Button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {SUGGESTED_COMMANDS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => setCommand(suggestion)}
            className="rounded border border-border bg-surface px-2 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {history.length === 0 ? (
        <p className="text-sm text-muted-foreground" role="status">
          Nenhum comando executado ainda.
        </p>
      ) : (
        <ul className="space-y-3" aria-live="polite">
          {history.map((item, index) => (
            <li
              key={`${item.command}-${index}`}
              className="overflow-hidden rounded-lg border border-border"
            >
              <p className="border-b border-border bg-surface px-3 py-2 font-mono text-xs">
                $ {item.command}
              </p>
              <pre className="max-h-64 overflow-auto bg-background px-3 py-2 font-mono text-xs text-muted-foreground">
                {item.lines.join("\n")}
              </pre>
              <p className="bg-surface px-3 py-1.5 text-[11px] text-muted-foreground">
                Comando terminou com código {item.exitCode}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
