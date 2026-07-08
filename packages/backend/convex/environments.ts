import { v } from "convex/values";

import { mutation, query } from "./_generated/server";
import { requireProjectAccess } from "./lib/access";
import { requireAuth, getUserId } from "./lib/auth";
import { slugify } from "./lib/env";

export const listByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, { projectId }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    const project = await ctx.db.get(projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    await requireProjectAccess(ctx, project, userId, "read");

    return ctx.db
      .query("environments")
      .withIndex("by_project", (q) => q.eq("projectId", projectId))
      .collect();
  },
});

export const create = mutation({
  args: {
    projectId: v.id("projects"),
    name: v.string(),
  },
  handler: async (ctx, { projectId, name }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);
    const trimmed = name.trim();

    if (!trimmed) {
      throw new Error("Environment name is required");
    }

    const project = await ctx.db.get(projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    await requireProjectAccess(ctx, project, userId, "write");

    const baseSlug = slugify(trimmed) || "env";
    let slug = baseSlug;
    let suffix = 1;

    while (
      await ctx.db
        .query("environments")
        .withIndex("by_project_and_slug", (q) => q.eq("projectId", projectId).eq("slug", slug))
        .unique()
    ) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    return ctx.db.insert("environments", {
      projectId,
      name: trimmed,
      slug,
      createdAt: Date.now(),
    });
  },
});
