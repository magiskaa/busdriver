import { getAuthUserId } from "@convex-dev/auth/server";
import { internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getUserId = query({
    handler: async (ctx) => {
        return await getAuthUserId(ctx);
    },
});

export const getUser = query({
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (userId === null) return null;
        const user = await ctx.db.get(userId);
        if (!user) return null;
        return {
            ...user,
            imageUrl: user.image ? await ctx.storage.getUrl(user.image) : null,
        };
    },
});

export const getByEmail = internalQuery({
    args: { 
        email: v.string() 
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", args.email))
            .unique();
    },
});

export const getUsers = query({
    handler: async (ctx) => {
        const users = await ctx.db
            .query("users")
            .take(200);
        
        return Promise.all(
            users.map(async (user) => {
                return {
                    ...user,
                    imageUrl: user.image ? await ctx.storage.getUrl(user.image) : null,
                };
            })
        );
    },
});

export const getUserById = query({
    args: { 
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const user = await ctx.db.get(args.userId);
        if (!user) return null;
        return {
            username: user.username,
            imageUrl: user.image ? await ctx.storage.getUrl(user.image) : null,
        };
    },
});

export const searchUser = query({
    args: { 
        username: v.string(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (userId === null) { return null; }

        const users = await ctx.db
            .query("users")
            .withSearchIndex("search_username", (q) => q.search("username", args.username))
            .take(20);

        return Promise.all( 
            users.filter(user => user._id !== userId).map(async (user) => {
                return {
                    userId: user._id,
                    username: user.username,
                    imageUrl: user.image ? await ctx.storage.getUrl(user.image) : null,
                };
            })
        );
    },
});

export const update = mutation({
    args: {
        username: v.optional(v.string()),
        image: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (userId === null) {
            throw new Error("Not authenticated");
        }

        const updates: { username?: string; image?: string } = {};
        if (args.username !== undefined) updates.username = args.username;
        if (args.image !== undefined) updates.image = args.image;

        await ctx.db.patch(userId, updates);
    },
});

export const generateUploadUrl = mutation(async (ctx) => {
    return await ctx.storage.generateUploadUrl();
});
