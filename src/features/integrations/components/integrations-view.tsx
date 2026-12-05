"use client";

import { PageHeader } from "@/components/layout/page-header";
import {
  AccessLinksSection,
} from "@/features/integrations/components/access-links";
import {
  ChatAiPaths,
} from "@/features/integrations/components/chat-ai-paths";
import {
  PatchImport,
} from "@/features/integrations/components/patch-import";
import {
  ProviderMatrix,
} from "@/features/integrations/components/provider-matrix";

export function IntegrationsView({ projectId }: { projectId: string }) {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Integrações de IA"
        description="Cada pessoa usa a própria conta — gratuita ou paga, de qualquer provedor. Aqui ficam os links de acesso, o status MCP, o Laboratório de compatibilidade e a porta universal de copiar e colar."
      />
      <ProviderMatrix />
      <ChatAiPaths />
      <AccessLinksSection projectId={projectId} />
      <PatchImport />
    </div>
  );
}
