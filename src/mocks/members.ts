import type { Member, Role } from "@/shared/types/core";

import { ANA, BRUNO, EMANUEL, RAFAEL } from "./actors";

const MEMBER_ROLES: Record<string, Role> = {
  "user-emanuel": "owner",
  "user-ana": "admin",
  "user-rafael": "developer",
  "user-bruno": "reviewer",
};

function toMember(actor: typeof EMANUEL, joinedAt: string): Member {
  return {
    id: `member-${actor.id}`,
    actor,
    email: `${actor.id.replace("user-", "")}@devcoletiva.dev`,
    role: MEMBER_ROLES[actor.id] ?? "developer",
    joinedAt,
  };
}

export const MEMBERS: Member[] = [
  toMember(EMANUEL, "2026-06-02T10:00:00-03:00"),
  toMember(ANA, "2026-07-15T10:00:00-03:00"),
  toMember(RAFAEL, "2026-08-20T10:00:00-03:00"),
  toMember(BRUNO, "2026-09-30T10:00:00-03:00"),
];
