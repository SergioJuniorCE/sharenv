import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

export type TeamRole = "owner" | "editor" | "viewer";
export type AccessLevel = "read" | "write" | "admin";

const roleAccess: Record<TeamRole, AccessLevel> = {
  viewer: "read",
  editor: "write",
  owner: "admin",
};

export async function getTeamMembership(
  ctx: QueryCtx | MutationCtx,
  teamId: Id<"teams">,
  userId: string,
) {
  return ctx.db
    .query("teamMembers")
    .withIndex("by_team_and_user", (q) => q.eq("teamId", teamId).eq("userId", userId))
    .unique();
}

export async function requireTeamMembership(
  ctx: QueryCtx | MutationCtx,
  teamId: Id<"teams">,
  userId: string,
  minimum: AccessLevel = "read",
) {
  const membership = await getTeamMembership(ctx, teamId, userId);
  if (!membership) {
    throw new Error("You are not a member of this team");
  }

  const access = roleAccess[membership.role];
  const levels: AccessLevel[] = ["read", "write", "admin"];
  if (levels.indexOf(access) < levels.indexOf(minimum)) {
    throw new Error("Insufficient permissions");
  }

  return membership;
}

export async function getProjectAccess(
  ctx: QueryCtx | MutationCtx,
  project: Doc<"projects">,
  userId: string,
): Promise<AccessLevel | null> {
  if (project.scope === "personal") {
    return project.ownerId === userId ? "admin" : null;
  }

  if (!project.teamId) {
    return null;
  }

  const membership = await getTeamMembership(ctx, project.teamId, userId);
  if (!membership) {
    return null;
  }

  return roleAccess[membership.role];
}

export async function requireProjectAccess(
  ctx: QueryCtx | MutationCtx,
  project: Doc<"projects">,
  userId: string,
  minimum: AccessLevel = "read",
) {
  const access = await getProjectAccess(ctx, project, userId);
  if (!access) {
    throw new Error("You do not have access to this project");
  }

  const levels: AccessLevel[] = ["read", "write", "admin"];
  if (levels.indexOf(access) < levels.indexOf(minimum)) {
    throw new Error("Insufficient permissions");
  }

  return access;
}
