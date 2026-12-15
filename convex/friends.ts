import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { presence } from "./presence";

export const sendRequest = mutation({
    args: {
        userA: v.id("users"),
        userB: v.id("users"),
    },
    handler: async (ctx, args) => {
        const [userA, userB] = args.userA < args.userB
            ? [args.userA, args.userB]
            : [args.userB, args.userA];

        const friendship = await ctx.db
            .query("friendships")
            .withIndex("by_pair", (q) => q.eq("userA", userA).eq("userB", userB))
            .unique();

        if (friendship) return;

        await ctx.db.insert("friendships", {
            userA: userA,
            userB: userB,
            requestedBy: args.userA,
            status: "pending",
            acceptedAt: undefined,
        });
    },
});

export const acceptRequest = mutation({
    args: {
        userA: v.id("users"),
        userB: v.id("users"),
    },
    handler: async (ctx, args) => {
        const [userA, userB] = args.userA < args.userB
            ? [args.userA, args.userB]
            : [args.userB, args.userA];

        const friendship = await ctx.db
            .query("friendships")
            .withIndex("by_pair", (q) => q.eq("userA", userA).eq("userB", userB))
            .unique();

        if (!friendship) return;

        if (friendship && friendship.status === "accepted") return;

        await ctx.db.patch(friendship._id, {
            ...friendship,
            status: "accepted",
            acceptedAt: Date.now(),
        });
    },
});

export const getRequests = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const asUserA = await ctx.db
            .query("friendships")
            .withIndex("by_userA_status", (q) => q.eq("userA", userId).eq("status", "pending"))
            .collect();

        const asUserB = await ctx.db
            .query("friendships")
            .withIndex("by_userB_status", (q) => q.eq("userB", userId).eq("status", "pending"))
            .collect();

        const requests = [...asUserA, ...asUserB].filter(req => req.requestedBy !== userId);

        return Promise.all(
            requests.map(async req => {
                const sender = await ctx.db.get(req.requestedBy);

                return {
                    ...req,
                    sender: sender ? {
                        username: sender.username,
                        imageUrl: sender.image ? await ctx.storage.getUrl(sender.image) : null,
                    } : null,
                };
            })
        )
    },
});

export const getRequestsByMe = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const asUserA = await ctx.db
            .query("friendships")
            .withIndex("by_userA_status", (q) => q.eq("userA", userId).eq("status", "pending"))
            .collect();

        const asUserB = await ctx.db
            .query("friendships")
            .withIndex("by_userB_status", (q) => q.eq("userB", userId).eq("status", "pending"))
            .collect();

        const requests = [...asUserA, ...asUserB].filter(req => req.requestedBy === userId);

        return Promise.all(
            requests.map(async req => {
                const recipient = await ctx.db.get(req.userA === userId ? req.userB : req.userA);

                return {
                    ...req,
                    recipient: recipient ? {
                        username: recipient.username,
                        imageUrl: recipient.image ? await ctx.storage.getUrl(recipient.image) : null,
                    } : null,
                };
            })
        )
    },
});

export const getFriendships = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const asUserA = await ctx.db
            .query("friendships")
            .withIndex("by_userA_status", (q) => q.eq("userA", userId))
            .collect();

        const asUserB = await ctx.db
            .query("friendships")
            .withIndex("by_userB_status", (q) => q.eq("userB", userId))
            .collect();

        return [...asUserA, ...asUserB];
    },
});

export const getFriends = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const asUserA = await ctx.db
            .query("friendships")
            .withIndex("by_userA_status", (q) => q.eq("userA", userId).eq("status", "accepted"))
            .collect();

        const asUserB = await ctx.db
            .query("friendships")
            .withIndex("by_userB_status", (q) => q.eq("userB", userId).eq("status", "accepted"))
            .collect();

        const friendIds = [...asUserA, ...asUserB].map(friendship => friendship.userA === userId ? friendship.userB : friendship.userA);

        return await Promise.all(
            friendIds.map(async friendId => {
                const friend = await ctx.db.get(friendId);
                if (!friend) return null;

                const stats = await ctx.db
                    .query("stats")
                    .withIndex("by_userId", (q) => q.eq("userId", friend._id))
                    .unique();

                const onlineRooms = await presence.listUser(ctx, friendId, true);
                
                return {
                    userId: friend._id,
                    username: friend.username,
                    imageUrl: friend.image ? await ctx.storage.getUrl(friend.image) : null,
                    online: onlineRooms.length > 0,
                    stats: stats ? {
                        games: stats.games,
                        lostGames: stats.lostGames,
                        sipsGiven: stats.sipsGiven,
                        sipsReceived: stats.sipsReceived,
                        drivingSips: stats.drivingSips,
                        drivingRecord: stats.drivingRecord,
                        cleanDrives: stats.cleanDrives
                    } : null,
                };
            })
        ) 
    },
});
