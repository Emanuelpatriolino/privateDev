import { createServer } from "node:http";

import next from "next";

import { createTerminalGateway, TERMINAL_WS_PATH } from "@/server/adapters/ws/terminal-ws";

/**
 * Servidor customizado (Fase 4, ADR-0003): Next + WebSocket no mesmo
 * processo. `npm run dev` continua Next puro — o terminal interativo por
 * WebSocket sobe com `npm run serve`. Rotas HTTP seguem idênticas; o
 * upgrade de `/api/ws/terminal` é autorizado no gateway antes de virar
 * sessão de shell.
 */

const port = Number(process.env.PORT ?? 3000);
const dev = process.env.NODE_ENV !== "production";

async function main(): Promise<void> {
  const app = next({ dev });
  await app.prepare();
  const handle = app.getRequestHandler();

  const gateway = createTerminalGateway();
  const server = createServer((req, res) => {
    void handle(req, res);
  });

  server.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    if (url.pathname === TERMINAL_WS_PATH) {
      void gateway.handleUpgrade(req, socket, head);
      return;
    }
    socket.destroy();
  });

  // Varredura de sessões ociosas (30 min sem atividade fecha a sessão).
  setInterval(() => void gateway.sweep(), 60_000).unref();

  server.listen(port, () => {
    console.log(`PrivateDev com WebSocket em http://localhost:${port}`);
  });
}

void main();
