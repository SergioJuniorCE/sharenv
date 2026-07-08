import { v } from "convex/values";

import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { requireProjectAccess, requireTeamMembership } from "./lib/access";
import { requireAuth, getUserId } from "./lib/auth";

const DEFAULT_ENVIRONMENTS = ["development", "staging", "production"] as const;

export const listPersonal = query({
  args: {},
  handler: async (ctx) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    return ctx.db
      .query("projects")
      .withIndex("by_personal_owner", (q) => q.eq("scope", "personal").eq("ownerId", userId))
      .collect();
  },
});

export const listByTeam = query({
  args: { teamId: v.id("teams") },
  handler: async (ctx, { teamId }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    await requireTeamMembership(ctx, teamId, userId, "read");

    return ctx.db
      .query("projects")
      .withIndex("by_team", (q) => q.eq("teamId", teamId))
      .collect();
  },
});

export const get = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, { projectId }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    const project = await ctx.db.get(projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    const access = await requireProjectAccess(ctx, project, userId, "read");
    return { ...project, access };
  },
});

export const createPersonal = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, { name, description }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);
    const trimmed = name.trim();

    if (!trimmed) {
      throw new Error("Project name is required");
    }

    const now = Date.now();
    const projectId = await ctx.db.insert("projects", {
      name: trimmed,
      description: description?.trim() || undefined,
      scope: "personal",
      ownerId: userId,
      createdAt: now,
      updatedAt: now,
    });

    await seedDefaultEnvironments(ctx, projectId, now);
    return projectId;
  },
});

export const createForTeam = mutation({
  args: {
    teamId: v.id("teams"),
    name: v.string(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, { teamId, name, description }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);
    const trimmed = name.trim();

    if (!trimmed) {
      throw new Error("Project name is required");
    }

    await requireTeamMembership(ctx, teamId, userId, "write");

    const now = Date.now();
    const projectId = await ctx.db.insert("projects", {
      name: trimmed,
      description: description?.trim() || undefined,
      scope: "team",
      teamId,
      ownerId: userId,
      createdAt: now,
      updatedAt: now,
    });

    await seedDefaultEnvironments(ctx, projectId, now);
    return projectId;
  },
});

export const remove = mutation({
  args: { projectId: v.id("projects") },
  handler: async (ctx, { projectId }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    const project = await ctx.db.get(projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    await requireProjectAccess(ctx, project, userId, "admin");

    const environments = await ctx.db
      .query("environments")
      .withIndex("by_project", (q) => q.eq("projectId", projectId))
      .collect();

    for (const environment of environments) {
      const secrets = await ctx.db
        .query("secrets")
        .withIndex("by_environment", (q) => q.eq("environmentId", environment._id))
        .collect();

      for (const secret of secrets) {
        await ctx.db.delete(secret._id);
      }
      await ctx.db.delete(environment._id);
    }

    await ctx.db.delete(projectId);
  },
});

async function seedDefaultEnvironments(
  ctx: MutationCtx,
  projectId: Id<"projects">,
  createdAt: number,
) {
  for (const name of DEFAULT_ENVIRONMENTS) {
    await ctx.db.insert("environments", {
      projectId,
      name,
      slug: name,
      createdAt,
    });
  }
}
