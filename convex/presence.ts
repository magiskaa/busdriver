import { getAuthUserId } from "@convex-dev/auth/server";
import { Presence } from "@convex-dev/presence";
import { v } from "convex/values";
import { components } from "./_generated/api";
import { mutation, query } from "./_generated/server";

export const presence = new Presence(components.presence);

export const heartbeat = mutation({
    args: {
        roomId: v.string(),
        userId: v.string(),
        sessionId: v.string(),
        interval: v.number(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);

        if (!userId || args.userId !== userId || args.roomId !== userId) {
            throw new Error("Unauthorized");
        }

        if (args.interval !== 10000) {
            throw new Error("Invalid heartbeat interval");
        }

        return await presence.heartbeat(
            ctx, userId, userId, args.sessionId, args.interval
        );
    },
});

export const list = query({
    args: { roomToken: v.string() },
    handler: async (ctx, { roomToken }) => {
        return await presence.list(ctx, roomToken);
    },
});

export const disconnect = mutation({
    args: { sessionToken: v.string() },
    handler: async (ctx, { sessionToken }) => {
        return await presence.disconnect(ctx, sessionToken);
    },
});