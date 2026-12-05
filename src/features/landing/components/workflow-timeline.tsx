import {
  CheckCircle2,
  ClipboardPaste,
  FileCode2,
  GitPullRequestArrow,
  KeyRound,
  Rocket,
  SquareTerminal,
  Upload,
} from "lucide-react";

const STEPS = [
  {
    icon: Upload,
    title: "Emanuel sobe o projeto",
    description:
      "Importa do GitHub, envia um zip ou começa de um template vazio.",
  },
  {
    icon: KeyRound,
    title: "Gera um link de acesso",
    description:
      "Com escopo, prazo e modo — por padrão aponta para um workspace de agente com branch própria.",
  },
  {
    icon: ClipboardPaste,
    title: "A IA entra pela melhor porta",
    description:
      "MCP, interface visual ou copiar e colar. Se nenhuma funcionar, orienta — nunca finge que executou.",
  },
  {
    icon: FileCode2,
    title: "Analisa, edita e salva",
    description:
      "Lê o contexto do projeto, implementa e salva com concorrência por hash.",
  },
  {
    icon: SquareTerminal,
    title: "Testa no terminal",
    description:
      "Roda build e testes no workspace isolado, corrige e confere o diff.",
  },
  {
    icon: GitPullRequestArrow,
    title: "Commit e push com aprovação",
    description:
      "Autoria identificada (pessoa + provedor). O push de IA só sai após aprovação humana.",
  },
  {
    icon: Rocket,
    title: "GitHub, CI e deploy",
    description:
      "Actions rodam os testes, a Vercel publica. A PrivateDev mostra os status.",
  },
  {
    icon: CheckCircle2,
    title: "Relatório na memória técnica",
    description:
      "Decisões e resultados ficam no projeto — não na conversa de uma IA.",
  },
];

export function WorkflowTimeline() {
  return (
    <section id="fluxo" className="mx-auto max-w-5xl px-4 py-16">
      <h2 className="text-center text-2xl font-semibold tracking-tight">
        Como funciona, de ponta a ponta
      </h2>
      <p className="mx-auto mt-2 max-w-xl text-center text-sm text-muted-foreground">
        O fluxo completo de uma tarefa entregue por uma IA — com humano no
        comando das decisões sensíveis.
      </p>
      <ol className="relative mt-10 grid gap-4 sm:grid-cols-2">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="relative flex gap-4 rounded-lg border border-border bg-surface p-4"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <step.icon className="h-4.5 w-4.5" aria-hidden />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Etapa {index + 1}
              </p>
              <h3 className="mt-0.5 text-sm font-semibold">{step.title}</h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
