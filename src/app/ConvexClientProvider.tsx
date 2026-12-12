"use client";

import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ReactNode } from "react";

import { useQuery } from "convex/react";
import usePresence from "@convex-dev/presence/react";
import { api } from "../../convex/_generated/api";
import { installRandomUUID } from "../lib/randomUUID";

if (typeof window !== "undefined") {
    installRandomUUID(window.crypto);
}

function OnlinePresence({ userId }: { userId: string }) {
    usePresence(api.presence, userId, userId);
    return null;
}

function PresenceTracker() {
    const userId = useQuery(api.users.getUserId);
    return userId ? <OnlinePresence userId={userId} /> : null;
}

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: { children: ReactNode; }) {
  	return( 
		<ConvexAuthProvider client={convex}>
			<PresenceTracker />
			{children}
		</ConvexAuthProvider>
	);
}