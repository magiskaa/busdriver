import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    ...authTables,
    users: defineTable({
        email: v.optional(v.string()),
        username: v.optional(v.string()),
        image: v.optional(v.string()),
    }).index("by_username", ["username"])
      .index("by_email", ["email"])
      .searchIndex("search_username", { searchField: "username" }),
    stats: defineTable({
        userId: v.id("users"),
        games: v.number(),
        lostGames: v.number(),
        sipsReceived: v.number(),
        sipsGiven: v.number(),
        drivingSips: v.number(),
        drivingRecord: v.optional(v.number()),
        cleanDrives: v.optional(v.number()),
        currentLosingStreak: v.optional(v.number()),
    }).index("by_userId", ["userId"]),
    reports: defineTable({
        userId: v.id("users"),
        text: v.string(),
        details: v.optional(v.object({
            likes: v.array(v.id("users")),
            dislikes: v.array(v.id("users")),
            fixed: v.boolean(),
        })),
    }).index("by_userId", ["userId"]),
    games: defineTable({
        pin: v.string(),
        status: v.union(v.literal("waiting"), v.literal("active"), v.literal("tied"), v.literal("driving"), v.literal("finished")),
        active: v.boolean(),
        host: v.id("users"),
        players: v.array(v.id("users")),
        options: v.optional(v.object({
            randomLosingCondition: v.boolean(),
            losingCondition: v.optional(v.string()),
            halfTheSips: v.boolean(),
        })),
        base: v.object({
            ready: v.array(v.id("users")),
            cardCount: v.optional(v.number()),
            deck: v.optional(v.array(v.string())),
            board: v.optional(v.array(v.string())),
            revealed: v.optional(v.array(v.number())),
            playerHands: v.optional(v.array(v.object({
                userId: v.id("users"),
                cards: v.array(v.string()),
                counter: v.optional(v.number()),
            }))),
            sips: v.optional(v.array(v.object({
                userId: v.id("users"),
                sipsReceived: v.number(),
                sipsGiven: v.number(),
            }))),
        }),
        tie: v.optional(v.object({
            isTied: v.boolean(),
            cards: v.array(v.string()),
            picked: v.array(v.number()),
            tiedPlayers: v.array(v.object({
                userId: v.id("users"),
                cardPicked: v.optional(v.number()),
                revealed: v.optional(v.boolean()),
            })),
        })),
        drive: v.object({
            ready: v.array(v.id("users")),
            loser: v.optional(v.id("users")),
            sips: v.optional(v.number()),
            deck: v.optional(v.array(v.string())),
            board: v.optional(v.array(v.string())),
            revealed: v.optional(v.array(v.number())),
            dealNewRoundAt: v.optional(v.number()),
            lastRevealedIndex: v.optional(v.number()),
            finishAt: v.optional(v.number()),
        }),
    }).index("by_pin", ["pin"])
      .index("by_active", ["active"])
      .index("by_status", ["status"]),
    cards: defineTable({
        userId: v.id("users"),
        backColor: v.optional(v.string()),
        faceColor: v.optional(v.string()),
        colors: v.optional(v.array(v.string())),
        backPattern: v.optional(v.string()),
        facePattern: v.optional(v.string()),
        patterns: v.optional(v.array(v.string())),
        backEffect: v.optional(v.string()),
        faceEffect: v.optional(v.string()),
        effects: v.optional(v.array(v.string())),
    }).index("by_userId", ["userId"]),
    achievements: defineTable({
        userId: v.id("users"),
        achieved: v.optional(v.array(v.object({
            category: v.string(),
            name: v.string(),
            date: v.string(),
        }))),
    }).index("by_userId", ["userId"]),
    friendships: defineTable({
        userA: v.id("users"),
        userB: v.id("users"),
        requestedBy: v.id("users"),
        status: v.union(v.literal("pending"), v.literal("accepted")),
        acceptedAt: v.optional(v.number()),
    }).index("by_pair", ["userA", "userB"])
      .index("by_userA_status", ["userA", "status"])
      .index("by_userB_status", ["userB", "status"]),
    invites: defineTable({
        sender: v.id("users"),
        receiver: v.id("users"),
        status: v.union(v.literal("pending"), v.literal("accepted"), v.literal("declined")),
        gamePin: v.string(),
    }).index("by_receiver", ["receiver"])
      .index("by_sender", ["sender"])
      .index("by_sen_rec_sta", ["sender", "receiver", "status"]),
});