import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internal } from "./_generated/api";

export const getInvites = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const invites = await ctx.db
            .query("invites")
            .withIndex("by_receiver", (q) => q.eq("receiver", userId))
            .collect();

        return invites.filter(invite => invite.status === "pending");
    },
});

export const getInvitesBySender = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const invites = await ctx.db
            .query("invites")
            .withIndex("by_sender", (q) => q.eq("sender", userId))
            .collect();

        return invites.filter(invite => invite.status === "pending");
    },
});

export const sendInvite = mutation({
    args: {
        receiver: v.id("users"),
        gamePin: v.string(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const invites = await ctx.db
            .query("invites")
            .withIndex("by_sen_rec_sta", (q) => q.eq("sender", userId).eq("receiver", args.receiver).eq("status", "pending"))
            .collect();
        
        if (invites.length > 0) return;

        const inviteId = await ctx.db.insert("invites", {
            sender: userId,
            receiver: args.receiver,
            status: "pending",
            gamePin: args.gamePin
        });

        await ctx.scheduler.runAfter(60_000, internal.invites.expireInvite, { inviteId })
    },
});

export const expireInvite = internalMutation({
    args: { 
        inviteId: v.id("invites") 
    },
    handler: async (ctx, args) => {
        const invite = await ctx.db.get(args.inviteId);
        
        if (invite?.status === "pending") {
            await ctx.db.patch(args.inviteId, {
                ...invite,
                status: "declined",
            });
        }
    },
});

export const acceptInvite = mutation({
    args: {
        inviteId: v.id("invites"),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const invite = await ctx.db.get(args.inviteId);

        if (invite?.status === "pending") {
            await ctx.db.patch(args.inviteId, {
                ...invite,
                status: "accepted",
            });
        }
    },
});

export const declineInvite = mutation({
    args: {
        inviteId: v.id("invites"),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const invite = await ctx.db.get(args.inviteId);

        if (invite?.status === "pending") {
            await ctx.db.patch(args.inviteId, {
                ...invite,
                status: "declined",
            });
        }
    },
});
