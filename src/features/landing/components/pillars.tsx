import {
  Bot,
  Code,
  GitBranch,
  MessageSquare,
  ShieldCheck,
  Terminal,
  Users2,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

const PILLARS = [
  {
    icon: Code,
    title: "Pilar 1 · Desenvolvimento humano",
    description:
      "Abra arquivos, escreva código, use o terminal Linux, gerencie branches e faça commit — tudo pelo navegador, sem precisar de IA, assinatura ou integração.",
    details: ["Editor profissional", "Terminal Linux", "Git completo"],
  },
  {
    icon: Bot,
    title: "Pilar 2 · Assistido por IA",
    description:
      "Conecte a IA que você já usa — ChatGPT, Claude, Gemini, DeepSeek — pela conta que já tem. Ela lê o projeto, edita arquivos, roda testes e prepara commits.",
    details: ["Conta própria, gratuita ou paga", "Sem API paga obrigatória", "Limites individuais respeitados"],
  },
  {
    icon: Users2,
    title: "Pilar 3 · Colaboração híbrida",
    description:
      "Vários desenvolvedores e diferentes IAs no mesmo projeto: cada um com identidade, permissões e workspace próprios, com versionamento e revisão.",
    details: ["Workspaces isolados", "Branches por colaborador", "Revisão antes do merge"],
  },
];

const EXAMPLE_TEAM = [
  { role: "Arquitetura e backend", who: "Emanuel", tool: "ChatGPT" },
  { role: "Frontend", who: "Ana", tool: "Claude" },
  { role: "Testes", who: "Rafael", tool: "Gemini" },
  { role: "Auditoria", who: "Bruno", tool: "DeepSeek" },
  { role: "Revisão manual", who: "Desenvolvedor", tool: "Sem IA" },
];

export function Pillars() {
  return (
    <section id="pilares" className="mx-auto max-w-5xl px-4 py-16">
      <h2 className="text-center text-2xl font-semibold tracking-tight">
        Três pilares fundamentais
      </h2>
      <p className="mx-auto mt-2 max-w-xl text-center text-sm text-muted-foreground">
        A plataforma permanece funcional em todos os cenários — sozinho, com sua
        IA, ou em equipe híbrida.
      </p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {PILLARS.map((pillar) => (
          <Card key={pillar.title}>
            <CardContent className="pt-4">
              <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <pillar.icon className="h-4.5 w-4.5" aria-hidden />
              </span>
              <h3 className="text-sm font-semibold">{pillar.title}</h3>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {pillar.description}
              </p>
              <ul className="mt-3 space-y-1.5">
                {pillar.details.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground"
                  >
                    <ShieldCheck className="h-3 w-3 text-success" aria-hidden />
                    {detail}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <CardContent className="pt-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-medium">
            <MessageSquare className="h-4 w-4 text-accent" aria-hidden />
            Exemplo de equipe no projeto YouLinkUp
          </div>
          <div className="grid gap-2 text-xs sm:grid-cols-5">
            {EXAMPLE_TEAM.map((row) => (
              <div
                key={row.role}
                className="rounded-lg border border-border bg-background/50 p-3"
              >
                <p className="text-muted-foreground">{row.role}</p>
                <p className="mt-1 font-medium">{row.who}</p>
                <p className="mt-0.5 flex items-center gap-1 text-muted-foreground">
                  <Terminal className="h-3 w-3" aria-hidden />
                  {row.tool}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
        <GitBranch className="h-3.5 w-3.5" aria-hidden />
        Salvar ≠ Commit ≠ Push ≠ Merge ≠ Deploy — cada etapa com controle próprio.
      </p>
    </section>
  );
}
