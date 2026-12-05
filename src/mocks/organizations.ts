import type { Organization } from "@/shared/types/core";

export const DEVCOLETIVA: Organization = {
  id: "org-devcoletiva",
  name: "DevColetiva",
  slug: "devcoletiva",
  plan: "Instância própria",
  memberCount: 4,
};

export const ORGANIZATIONS: Organization[] = [DEVCOLETIVA];
