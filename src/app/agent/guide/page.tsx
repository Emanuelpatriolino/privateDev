import { AgentGuide } from "@/features/agent-mode/components/agent-guide";

/**
 * Mesmo guia de `/agent`, na URL prevista pelo plano (seção 7.2):
 * /agent/guide explica à IA o que ela pode fazer e quais são os limites.
 */
export const metadata = { title: "Guia do agente" };

export default function AgentGuidePage() {
  return <AgentGuide />;
}
