import { MessagesSquare } from "lucide-react";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TD, TH, TR } from "@/components/ui/table";
import { useChatAiPaths } from "@/features/integrations/api/use-integrations";
import { CHAT_AI_PATH_META } from "@/shared/constants";

/**
 * Tabela da seção 7.7 do plano: o que uma IA de chat precisa para editar
 * o projeto, da porta mais confiável para a menos confiável.
 */
export function ChatAiPaths() {
  const { data: paths } = useChatAiPaths();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessagesSquare className="h-4 w-4 text-accent" aria-hidden />
          O que uma IA de chat precisa para editar o projeto
        </CardTitle>
        <CardDescription>
          Da porta mais confiável para a menos confiável. Os requisitos
          descrevem o caso do Claude no claude.ai e precisam ser revalidados
          por provedor e plano no spike S1.
        </CardDescription>
      </CardHeader>
      <div className="px-4 pb-4">
        <Table>
          <thead>
            <tr>
              <TH className="w-8">#</TH>
              <TH>Porta</TH>
              <TH>O que a IA ganha</TH>
              <TH>Depende de</TH>
              <TH>Validação</TH>
            </tr>
          </thead>
          <tbody>
            {(paths ?? []).map((path) => {
              const meta = CHAT_AI_PATH_META[path.validation];
              return (
                <TR key={path.order}>
                  <TD className="text-sm text-muted-foreground">
                    {path.order}
                  </TD>
                  <TD className="text-sm font-medium">{path.door}</TD>
                  <TD className="max-w-64 text-xs leading-5 text-muted-foreground">
                    {path.gain}
                  </TD>
                  <TD className="max-w-64 text-xs leading-5 text-muted-foreground">
                    {path.dependsOn}
                  </TD>
                  <TD>
                    <Badge variant={meta.variant}>{meta.label}</Badge>
                  </TD>
                </TR>
              );
            })}
          </tbody>
        </Table>
      </div>
      <div className="border-t border-border px-4 py-3">
        <p className="text-[11px] text-muted-foreground">
          Para IAs sem MCP e sem navegação, o pacote de contexto com
          importação de patch (abaixo) funciona com qualquer modelo.
        </p>
      </div>
    </Card>
  );
}
