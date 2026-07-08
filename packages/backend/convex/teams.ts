import { v } from "convex/values";

import { mutation, query } from "./_generated/server";
import { requireTeamMembership } from "./lib/access";
import { requireAuth, getUserId } from "./lib/auth";
import { slugify } from "./lib/env";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    const memberships = await ctx.db
      .query("teamMembers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const teams = await Promise.all(
      memberships.map(async (membership) => {
        const team = await ctx.db.get(membership.teamId);
        if (!team) {
          return null;
        }
        return {
          ...team,
          role: membership.role,
        };
      }),
    );

    return teams.filter((team) => team !== null);
  },
});

export const get = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    const team = await ctx.db.get(teamId);
    if (!team) {
      throw new Error("Team not found");
    }

    const membership = await requireTeamMembership(ctx, teamId, userId, "read");
    return { ...team, role: membership.role };
  },
});

export const create = mutation({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);
    const trimmed = name.trim();

    if (!trimmed) {
      throw new Error("Team name is required");
    }

    const baseSlug = slugify(trimmed) || "team";
    let slug = baseSlug;
    let suffix = 1;

    while (
      await ctx.db
        .query("teams")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique()
    ) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const now = Date.now();
    const teamId = await ctx.db.insert("teams", {
      name: trimmed,
      slug,
      createdAt: now,
      createdBy: userId,
    });

    await ctx.db.insert("teamMembers", {
      teamId,
      userId,
      role: "owner",
      joinedAt: now,
    });

    return teamId;
  },
});

export const inviteMember = mutation({
  args: {
    teamId: v.id("teams"),
    userId: v.string(),
    role: v.union(v.literal("editor"), v.literal("viewer")),
  },
  handler: async (ctx, { teamId, userId, role }) => {
    const identity = await requireAuth(ctx);
    const currentUserId = getUserId(identity);

    await requireTeamMembership(ctx, teamId, currentUserId, "admin");

    const existing = await ctx.db
      .query("teamMembers")
      .withIndex("by_team_and_user", (q) => q.eq("teamId", teamId).eq("userId", userId))
      .unique();

    if (existing) {
      throw new Error("User is already a member of this team");
    }

    await ctx.db.insert("teamMembers", {
      teamId,
      userId,
      role,
      joinedAt: Date.now(),
    });
  },
});
