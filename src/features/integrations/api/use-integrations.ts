"use client";

import { useQuery } from "@tanstack/react-query";

import {
  ACCESS_LINKS,
  AGENT_SESSIONS,
  CHAT_AI_PATHS,
  LAB_LAST_RUN,
  PROVIDERS,
} from "@/mocks/integrations";
import type {
  AccessLink,
  AgentSession,
  AiProvider,
  ChatAiPath,
} from "@/shared/types/domain";

import { YOULINKUP } from "@/mocks/projects";

export function useProviders() {
  return useQuery({
    queryKey: ["providers"],
    queryFn: async (): Promise<AiProvider[]> => PROVIDERS,
  });
}

export function useAccessLinks(projectId: string) {
  return useQuery({
    queryKey: ["access-links", projectId],
    queryFn: async (): Promise<AccessLink[]> =>
      ACCESS_LINKS.filter((link) => link.projectId === projectId),
  });
}

export function useAgentSessions() {
  return useQuery({
    queryKey: ["agent-sessions"],
    queryFn: async (): Promise<AgentSession[]> => AGENT_SESSIONS,
  });
}

export function useCompatibilityLab() {
  return useQuery({
    queryKey: ["compatibility-lab"],
    queryFn: async () => LAB_LAST_RUN,
  });
}

export function useChatAiPaths() {
  return useQuery({
    queryKey: ["chat-ai-paths"],
    queryFn: async (): Promise<ChatAiPath[]> => CHAT_AI_PATHS,
  });
}

export const CURRENT_PROJECT_ID = YOULINKUP.id;
