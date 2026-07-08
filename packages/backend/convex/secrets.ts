import { v } from "convex/values";

import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { requireProjectAccess } from "./lib/access";
import { requireAuth, getUserId } from "./lib/auth";
import { decryptValue, encryptValue } from "./lib/encryption";
import { formatEnvContent, parseEnvContent } from "./lib/env";

async function getEnvironmentWithAccess(
  ctx: QueryCtx | MutationCtx,
  environmentId: Id<"environments">,
  userId: string,
  minimum: "read" | "write" | "admin",
) {
  const environment = await ctx.db.get(environmentId);
  if (!environment) {
    throw new Error("Environment not found");
  }

  const project = await ctx.db.get(environment.projectId);
  if (!project) {
    throw new Error("Project not found");
  }

  const access = await requireProjectAccess(ctx, project, userId, minimum);
  return { environment, project, access };
}

export const listByEnvironment = query({
  args: { environmentId: v.id("environments") },
  handler: async (ctx, { environmentId }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    await getEnvironmentWithAccess(ctx, environmentId, userId, "read");

    const secrets = await ctx.db
      .query("secrets")
      .withIndex("by_environment", (q) => q.eq("environmentId", environmentId))
      .collect();

    const decrypted = await Promise.all(
      secrets.map(async (secret) => ({
        _id: secret._id,
        key: secret.key,
        value: await decryptValue(secret.encryptedValue),
        createdAt: secret.createdAt,
        updatedAt: secret.updatedAt,
      })),
    );

    return decrypted.sort((a, b) => a.key.localeCompare(b.key));
  },
});

export const exportEnv = query({
  args: { environmentId: v.id("environments") },
  handler: async (ctx, { environmentId }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    await getEnvironmentWithAccess(ctx, environmentId, userId, "read");

    const secrets = await ctx.db
      .query("secrets")
      .withIndex("by_environment", (q) => q.eq("environmentId", environmentId))
      .collect();

    const entries = await Promise.all(
      secrets.map(async (secret) => ({
        key: secret.key,
        value: await decryptValue(secret.encryptedValue),
      })),
    );

    return formatEnvContent(entries.sort((a, b) => a.key.localeCompare(b.key)));
  },
});

export const upsert = mutation({
  args: {
    environmentId: v.id("environments"),
    key: v.string(),
    value: v.string(),
  },
  handler: async (ctx, { environmentId, key, value }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);
    const trimmedKey = key.trim();

    if (!trimmedKey) {
      throw new Error("Secret key is required");
    }

    await getEnvironmentWithAccess(ctx, environmentId, userId, "write");

    const encryptedValue = await encryptValue(value);
    const now = Date.now();

    const existing = await ctx.db
      .query("secrets")
      .withIndex("by_environment_and_key", (q) =>
        q.eq("environmentId", environmentId).eq("key", trimmedKey),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        encryptedValue,
        updatedAt: now,
      });
      return existing._id;
    }

    return ctx.db.insert("secrets", {
      environmentId,
      key: trimmedKey,
      encryptedValue,
      createdAt: now,
      updatedAt: now,
      createdBy: userId,
    });
  },
});

export const remove = mutation({
  args: { secretId: v.id("secrets") },
  handler: async (ctx, { secretId }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    const secret = await ctx.db.get(secretId);
    if (!secret) {
      throw new Error("Secret not found");
    }

    await getEnvironmentWithAccess(ctx, secret.environmentId, userId, "write");
    await ctx.db.delete(secretId);
  },
});

export const importEnv = mutation({
  args: {
    environmentId: v.id("environments"),
    content: v.string(),
    mode: v.union(v.literal("merge"), v.literal("replace")),
  },
  handler: async (ctx, { environmentId, content, mode }) => {
    const identity = await requireAuth(ctx);
    const userId = getUserId(identity);

    await getEnvironmentWithAccess(ctx, environmentId, userId, "write");

    const entries = parseEnvContent(content);
    if (entries.length === 0) {
      throw new Error("No valid environment variables found in pasted content");
    }

    if (mode === "replace") {
      const existing = await ctx.db
        .query("secrets")
        .withIndex("by_environment", (q) => q.eq("environmentId", environmentId))
        .collect();

      for (const secret of existing) {
        await ctx.db.delete(secret._id);
      }
    }

    const now = Date.now();
    let imported = 0;

    for (const entry of entries) {
      const encryptedValue = await encryptValue(entry.value);
      const existing = await ctx.db
        .query("secrets")
        .withIndex("by_environment_and_key", (q) =>
          q.eq("environmentId", environmentId).eq("key", entry.key),
        )
        .unique();

      if (existing) {
        await ctx.db.patch(existing._id, {
          encryptedValue,
          updatedAt: now,
        });
      } else {
        await ctx.db.insert("secrets", {
          environmentId,
          key: entry.key,
          encryptedValue,
          createdAt: now,
          updatedAt: now,
          createdBy: userId,
        });
      }
      imported += 1;
    }

    return { imported };
  },
});
