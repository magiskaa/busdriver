import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getCards = query({
    args: {
        userId: v.id("users")
    },
    handler: async (ctx, args) => {
        const cards = await ctx.db
            .query("cards")
            .withIndex("by_userId", (q) => q.eq("userId", args.userId))
            .unique();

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
    },
});

export const updateCards = mutation({
    args: {
        userId: v.id("users"),
        backColor: v.string(),
        faceColor: v.string(),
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
            });
            return;
        }

        await ctx.db.patch(cards._id, {
            backColor: args.backColor,
            faceColor: args.faceColor,
        });
    },
});