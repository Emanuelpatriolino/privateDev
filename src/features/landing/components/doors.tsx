import {
  Bot,
  ClipboardPaste,
  MonitorSmartphone,
  MousePointerClick,
  Network,
  User,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const DOORS = [
  {
    icon: User,
    name: "Manual",
    tag: "Sempre disponível",
    description:
      "A pessoa usa a IDE no navegador: editor, terminal, Git e tarefas. Nada depende de IA.",
  },
  {
    icon: MousePointerClick,
    name: "Visual",
    tag: "Modo agente",
    description:
      "A IA com navegação abre o link autorizado e opera uma interface simples, feita para agentes. IAs de chat usam o modo leitura por link e devolvem um patch.",
  },
  {
    icon: Network,
    name: "MCP / conector",
    tag: "Opcional",
    description:
      "Ferramentas estruturadas do servidor MCP da PrivateDev, quando o plano do provedor aceita.",
  },
  {
    icon: MonitorSmartphone,
    name: "Agente local",
    tag: "Complementar",
    description:
      "CLI na máquina do desenvolvedor conecta ferramentas locais ao projeto, sem portas abertas.",
  },
  {
    icon: ClipboardPaste,
    name: "Copiar e colar",
    tag: "Funciona com qualquer IA",
    description:
      "Pacote de contexto sai daqui; o patch da IA entra, é validado e aplicado com autoria.",
  },
];

export function Doors() {
  return (
    <section id="portas" className="border-y border-border bg-surface/40">
      <div className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="text-center text-2xl font-semibold tracking-tight">
          Cinco portas de acesso
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-muted-foreground">
          Todas usam o mesmo núcleo de operações, com as mesmas permissões e a
          mesma auditoria. Capacidades de provedores são validadas, nunca
          presumidas.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DOORS.map((door, index) => (
            <Card
              key={door.name}
              className={index === 0 ? "border-accent/40" : undefined}
            >
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <door.icon className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <Badge variant={index === 0 ? "accent" : "outline"}>
                    {door.tag}
                  </Badge>
                </div>
                <h3 className="mt-3 text-sm font-semibold">{door.name}</h3>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                  {door.description}
                </p>
              </CardContent>
            </Card>
          ))}
          <Card className="border-dashed">
            <CardContent className="flex h-full flex-col justify-center pt-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Bot className="h-4.5 w-4.5" aria-hidden />
              </span>
              <h3 className="mt-3 text-sm font-semibold">Princípio fundamental</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                A PrivateDev continua funcionando perfeitamente mesmo que
                nenhum colaborador conecte uma IA. A inteligência é capacidade
                adicional, nunca dependência.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
