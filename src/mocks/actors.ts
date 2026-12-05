import type { Actor } from "@/shared/types/core";

export const EMANUEL: Actor = {
  id: "user-emanuel",
  kind: "human",
  name: "Emanuel Costa",
};

export const ANA: Actor = { id: "user-ana", kind: "human", name: "Ana Ribeiro" };

export const RAFAEL: Actor = {
  id: "user-rafael",
  kind: "human",
  name: "Rafael Lima",
};

export const BRUNO: Actor = {
  id: "user-bruno",
  kind: "human",
  name: "Bruno Tavares",
};

export const AI_CHATGPT: Actor = {
  id: "ai-chatgpt",
  kind: "ai",
  name: "ChatGPT",
  provider: "OpenAI",
  delegatedBy: "Emanuel Costa",
};

export const AI_CLAUDE: Actor = {
  id: "ai-claude",
  kind: "ai",
  name: "Claude",
  provider: "Anthropic",
  delegatedBy: "Ana Ribeiro",
};

export const AI_GEMINI: Actor = {
  id: "ai-gemini",
  kind: "ai",
  name: "Gemini",
  provider: "Google",
  delegatedBy: "Rafael Lima",
};

export const AI_DEEPSEEK: Actor = {
  id: "ai-deepseek",
  kind: "ai",
  name: "DeepSeek",
  provider: "DeepSeek",
  delegatedBy: "Bruno Tavares",
};

export const SYSTEM: Actor = { id: "system", kind: "system", name: "Sistema" };

export function actorLabel(actor: Actor): string {
  if (actor.kind === "ai" && actor.delegatedBy) {
    return `${actor.name} (${actor.provider}), delegado por ${actor.delegatedBy}`;
  }
  if (actor.kind === "ai") return `${actor.name} (${actor.provider ?? "IA"})`;
  return actor.name;
}
