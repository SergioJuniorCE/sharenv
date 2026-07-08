import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const teamRole = v.union(v.literal("owner"), v.literal("editor"), v.literal("viewer"));

export default defineSchema({
  teams: defineTable({
    name: v.string(),
    slug: v.string(),
    createdAt: v.number(),
    createdBy: v.string(),
  }).index("by_slug", ["slug"]),

  teamMembers: defineTable({
    teamId: v.id("teams"),
    userId: v.string(),
    role: teamRole,
    joinedAt: v.number(),
  })
    .index("by_team", ["teamId"])
    .index("by_user", ["userId"])
    .index("by_team_and_user", ["teamId", "userId"]),

  projects: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    scope: v.union(v.literal("personal"), v.literal("team")),
    teamId: v.optional(v.id("teams")),
    ownerId: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_personal_owner", ["scope", "ownerId"])
    .index("by_team", ["teamId"]),

  environments: defineTable({
    projectId: v.id("projects"),
    name: v.string(),
    slug: v.string(),
    createdAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_project_and_slug", ["projectId", "slug"]),

  secrets: defineTable({
    environmentId: v.id("environments"),
    key: v.string(),
    encryptedValue: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
    createdBy: v.string(),
  })
    .index("by_environment", ["environmentId"])
    .index("by_environment_and_key", ["environmentId", "key"]),
});
