import { getAuthUserId } from "@convex-dev/auth/server";
import { query } from "./_generated/server";
import { v } from "convex/values";

export const achievementCategories = {
	gamesPlayed: {
		label: "Games Played",
		metric: "games",
		milestones: [
			{ name: "gp10", required: 10, text: "10 Games Played", color: "#305cde", colorName: "Royal Blue" },
			{ name: "gp25", required: 25, text: "25 Games Played", pattern: "stripes", patternName: "Vertical Stripes" },
			{ name: "gp50", required: 50, text: "50 Games Played", color: "#069494", colorName: "Teal" },
			{ name: "gp100", required: 100, text: "100 Games Played", pattern: "rings", patternName: "Rings" },
			{ name: "gp200", required: 200, text: "200 Games Played", color: "#4682b4", colorName: "Steel Blue" },
			{ name: "gp500", required: 500, text: "500 Games Played", pattern: "constellation", patternName: "Constellation" },
			{ name: "gp1000", required: 1000, text: "1000 Games Played", effect: "holographic", effectName: "Holographic Shimmer" },
		],
	},
	gamesLost: {
		label: "Games Lost",
		metric: "lostGames",
		milestones: [
			{ name: "gl1", required: 1, text: "First Loss", pattern: "pinstripe", patternName: "Horizontal Lines" },
			{ name: "gl5", required: 5, text: "5 Games Lost", color: "#7209b7", colorName: "Purple" },
			{ name: "gl10", required: 10, text: "10 Games Lost", color: "#9c51b6", colorName: "Purple Plum" },
			{ name: "gl25", required: 25, text: "25 Games Lost", pattern: "checkers", patternName: "Checkerboard" },
			{ name: "gl50", required: 50, text: "50 Games Lost", pattern: "scales", patternName: "Overlapping Scales" },
			{ name: "gl100", required: 100, text: "100 Games Lost", color: "#ed80e9", colorName: "Orchid" },
			{ name: "gl250", required: 250, text: "250 Games Lost", effect: "fractured", effectName: "Fractured Glass" },
		],
	},
	losingStreak: {
		label: "Losing Streak",
		metric: "currentLosingStreak",
		milestones: [
			{ name: "ls2", required: 2, text: "2 Game Losing Streak", color: "#950606", colorName: "Dark Red" },
			{ name: "ls3", required: 3, text: "3 Game Losing Streak", color: "#b22222", colorName: "Crimson" },
			{ name: "ls4", required: 4, text: "4 Game Losing Streak", pattern: "deco", patternName: "Art Deco Fans" },
			{ name: "ls5", required: 5, text: "5 Game Losing Streak", pattern: "brick", patternName: "Brickwork" },
			{ name: "ls6", required: 6, text: "6 Game Losing Streak", color: "#ff46a2", colorName: "Hot Pink" },
			{ name: "ls7", required: 7, text: "7 Game Losing Streak", pattern: "ripples", patternName: "Concetric Ripples" },
			{ name: "ls8", required: 8, text: "8 Game Losing Streak", effect: "flames", effectName: "Flickering Flames" },
		],
	},
	sipsGiven: {
		label: "Sips Given",
		metric: "sipsGiven",
		milestones: [
			{ name: "sg100", required: 100, text: "100 Sips Given", pattern: "grid", patternName: "Square Grid" },
			{ name: "sg250", required: 250, text: "250 Sips Given", pattern: "diamonds", patternName: "Diamond Grid" },
			{ name: "sg1000", required: 1000, text: "1000 Sips Given", color: "#ffef00", colorName: "Canary Yellow" },
			{ name: "sg2500", required: 2500, text: "2500 Sips Given", pattern: "confetti", patternName: "Confetti" },
			{ name: "sg10000", required: 10000, text: "10000 Sips Given", pattern: "circuit", patternName: "Circuit Board" },
			{ name: "sg25000", required: 25000, text: "25000 Sips Given", color: "#efbf04", colorName: "Gold" },
			{ name: "sg50000", required: 50000, text: "50000 Sips Given", effect: "droplets", effectName: "Beer Droplets" },
		],
	},
	sipsReceived: {
		label: "Sips Received",
		metric: "sipsReceived",
		milestones: [
			{ name: "sr100", required: 100, text: "100 Sips Received", pattern: "diagonal", patternName: "Diagonal Lines" },
			{ name: "sr250", required: 250, text: "250 Sips Received", pattern: "dots", patternName: "Dots" },
			{ name: "sr1000", required: 1000, text: "1000 Sips Received", color: "#f4a261", colorName: "Sandy Orange" },
			{ name: "sr2500", required: 2500, text: "2500 Sips Received", pattern: "zigzag", patternName: "Zigzag" },
			{ name: "sr10000", required: 10000, text: "10000 Sips Received", color: "#ffd3ac", colorName: "Peach" },
			{ name: "sr25000", required: 25000, text: "25000 Sips Received", pattern: "woven", patternName: "Woven Bands" },
			{ name: "sr50000", required: 50000, text: "50000 Sips Received", effect: "bubbles", effectName: "Rising Bubbles" },
		],
	},
	drivingRecord: {
		label: "Driving Record",
		metric: "drivingRecord",
		milestones: [
			{ name: "dr20", required: 20, text: "20 Driving Record", color: "#588157", colorName: "Forest Green" },
			{ name: "dr40", required: 40, text: "40 Driving Record", color: "#00a6a6", colorName: "Turquoise" },
			{ name: "dr60", required: 60, text: "60 Driving Record", pattern: "racing", patternName: "Racing Stripes" },
			{ name: "dr70", required: 70, text: "70 Driving Record", color: "#8ac926", colorName: "Lime" },
			{ name: "dr80", required: 80, text: "80 Driving Record", color: "#06d6a0", colorName: "Mint" },
			{ name: "dr90", required: 90, text: "90 Driving Record", color: "#00674f", colorName: "Emerald" },
			{ name: "dr100", required: 100, text: "100 Driving Record", effect: "tracks", effectName: "Tire Tracks" },
		],
	},
} as const;

export const getAchievements = query({
	args: {
		userId: v.optional(v.id("users")),
	},
	handler: async (ctx, args) => {
		const userId = args.userId ?? await getAuthUserId(ctx);
		if (!userId) return null;

		const record = await ctx.db
			.query("achievements")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.unique();
		const earned = record?.achieved ?? [];

		const categories = Object.entries(achievementCategories).map(([category, definition]) => {
			const categoryEarned = earned
				.filter((entry) => entry.category === category)
				.map((entry) => {
					const milestone = definition.milestones.find((item) => item.name === entry.name);
					const rank = definition.milestones.findIndex((item) => item.name === entry.name) + 1;
					return milestone ? { ...entry, ...milestone, category, rank } : null;
				})
				.filter((entry) => entry !== null)
				.sort((a, b) => b.rank - a.rank);

			return {
				category,
				label: definition.label,
				best: categoryEarned[0] ?? null,
				achievements: definition.milestones.map((milestone, index) => ({
					...milestone,
					rank: index + 1,
					earned: categoryEarned.some((entry) => entry.name === milestone.name),
				})),
			};
		});

		return categories;
	},
});
