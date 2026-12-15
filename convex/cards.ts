import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getCards = query({
    args: {},
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const cards = await ctx.db
            .query("cards")
            .withIndex("by_userId", (q) => q.eq("userId", userId))
            .unique();

        if (!cards) {
            return {
                backColor: "bg-blue-600",
                faceColor: "bg-white",
                colors: [],
                backPattern: "default",
                facePattern: "none",
                patterns: [],
                backEffect: "none",
                faceEffect: "none",
                effects: [],
            };
        } else {
            return {
                backColor: cards?.backColor ?? "bg-blue-600",
                faceColor: cards?.faceColor ?? "bg-white",
                colors: cards?.colors ?? [],
                backPattern: cards?.backPattern ?? "default",
                facePattern: cards?.facePattern ?? "none",
                patterns: cards?.patterns ?? [],
                backEffect: cards?.backEffect ?? "none",
                faceEffect: cards?.faceEffect ?? "none",
                effects: cards?.effects ?? [],
            };
        }

    },
});

export const updateCards = mutation({
    args: {
        userId: v.id("users"),
        backColor: v.string(),
        faceColor: v.string(),
        backPattern: v.string(),
        facePattern: v.string(),
        backEffect: v.string(),
        faceEffect: v.string(),
    },
    handler: async (ctx, args) => {
        const cards = await ctx.db
            .query("cards")
            .withIndex("by_userId", (q) => q.eq("userId", args.userId))
            .unique();

        if (!cards) {
            await ctx.db.insert("cards", {
                userId: args.userId,
                backColor: args.backColor,
                faceColor: args.faceColor,
                colors: [],
                backPattern: args.backPattern,
                facePattern: args.facePattern,
                patterns: [],
                backEffect: args.backEffect,
                faceEffect: args.faceEffect,
                effects: [],
            });
            return;
        }

        await ctx.db.patch(cards._id, {
            ...cards,
            backColor: args.backColor,
            faceColor: args.faceColor,
            backPattern: args.backPattern,
            facePattern: args.facePattern,
            backEffect: args.backEffect,
            faceEffect: args.faceEffect,
        });
    },
});