import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";

export const achievementCategories = {
	gamesPlayed: {
		label: "Games Played",
		metric: "games",
		milestones: [
			{ name: "gp10", required: 10, text: "10 Games Played", color: "#8fd9fb", colorName: "Baby Blue" },
			{ name: "gp25", required: 25, text: "25 Games Played", pattern: "stripes", patternName: "Vertical Stripes" },
			{ name: "gp50", required: 50, text: "50 Games Played", color: "#069494", colorName: "Teal" },
			{ name: "gp100", required: 100, text: "100 Games Played", effect: "deal", effectName: "Dealing Cards" },
			{ name: "gp200", required: 200, text: "200 Games Played", color: "#272757", colorName: "Midnight Blue" },
			{ name: "gp500", required: 500, text: "500 Games Played", pattern: "ripples", patternName: "Concentric ripples" },
			{ name: "gp1000", required: 1000, text: "1000 Games Played", effect: "confetti", effectName: "Confetti" },
		],
	},
	gamesLost: {
		label: "Games Lost",
		metric: "lostGames",
		milestones: [
			{ name: "gl1", required: 1, text: "First Loss", color: "#7209b7", colorName: "Purple" },
			{ name: "gl5", required: 5, text: "5 Games Lost", color: "#9c51b6", colorName: "Purple Plum" },
			{ name: "gl10", required: 10, text: "10 Games Lost", pattern: "zigzag", patternName: "Zigzag" },
			{ name: "gl25", required: 25, text: "25 Games Lost", effect: "glass", effectName: "Broken Glass" },
			{ name: "gl50", required: 50, text: "50 Games Lost", pattern: "constellation", patternName: "Star Map" },
			{ name: "gl100", required: 100, text: "100 Games Lost", color: "#ed80e9", colorName: "Orchid" },
			{ name: "gl250", required: 250, text: "250 Games Lost", effect: "bubbles", effectName: "Bubbles" },
		],
	},
	losingStreak: {
		label: "Losing Streak",
		metric: "currentLosingStreak",
		milestones: [
			{ name: "ls2", required: 2, text: "2 Game Losing Streak", color: "#950606", colorName: "Dark Red" },
			{ name: "ls3", required: 3, text: "3 Game Losing Streak", color: "#b22222", colorName: "Crimson" },
			{ name: "ls4", required: 4, text: "4 Game Losing Streak", color: "#ff46a2", colorName: "Hot Pink" },
			{ name: "ls5", required: 5, text: "5 Game Losing Streak", effect: "flames", effectName: "Flames" },
			{ name: "ls6", required: 6, text: "6 Game Losing Streak", pattern: "scales", patternName: "Scales" },
			{ name: "ls7", required: 7, text: "7 Game Losing Streak", pattern: "brick", patternName: "Brickwork" },
			{ name: "ls8", required: 8, text: "8 Game Losing Streak", effect: "rain", effectName: "Rain" },
		],
	},
	sipsGiven: {
		label: "Sips Given",
		metric: "sipsGiven",
		milestones: [
			{ name: "sg100", required: 100, text: "100 Sips Given", color: "#ffef00", colorName: "Canary Yellow" },
			{ name: "sg250", required: 250, text: "250 Sips Given", pattern: "diamonds", patternName: "Diamond Grid" },
			{ name: "sg1000", required: 1000, text: "1000 Sips Given", pattern: "checkers", patternName: "Checkers" },
			{ name: "sg2500", required: 2500, text: "2500 Sips Given", effect: "pass", effectName: "Passing Drinks" },
			{ name: "sg10000", required: 5000, text: "5000 Sips Given", pattern: "circuit", patternName: "Circuit Board" },
			{ name: "sg25000", required: 10000, text: "10000 Sips Given", color: "#efbf04", colorName: "Gold" },
			{ name: "sg50000", required: 20000, text: "20000 Sips Given", effect: "hearts", effectName: "Hearts" },
		],
	},
	sipsReceived: {
		label: "Sips Received",
		metric: "sipsReceived",
		milestones: [
			{ name: "sr100", required: 100, text: "100 Sips Received", color: "#ffd3ac", colorName: "Peach" },
			{ name: "sr250", required: 250, text: "250 Sips Received", pattern: "dots", patternName: "Dots" },
			{ name: "sr1000", required: 1000, text: "1000 Sips Received", color: "#f4a261", colorName: "Sandy Orange" },
			{ name: "sr2500", required: 2500, text: "2500 Sips Received", effect: "droplets", effectName: "Beer Droplets" },
			{ name: "sr10000", required: 5000, text: "5000 Sips Received", color: "#c68346", colorName: "Copper" },
			{ name: "sr25000", required: 10000, text: "10000 Sips Received", pattern: "woven", patternName: "Woven Bands" },
			{ name: "sr50000", required: 20000, text: "20000 Sips Received", effect: "hypnosis", effectName: "Hypnosis" },
		],
	},
	drivingRecord: {
		label: "Driving Record",
		metric: "drivingRecord",
		milestones: [
			{ name: "dr20", required: 20, text: "20 Driving Record", color: "#588157", colorName: "Forest Green" },
			{ name: "dr40", required: 40, text: "40 Driving Record", color: "#00a6a6", colorName: "Turquoise" },
			{ name: "dr60", required: 60, text: "60 Driving Record", pattern: "racing", patternName: "Racing Stripes" },
			{ name: "dr70", required: 70, text: "70 Driving Record", effect: "tracks", effectName: "Tire Tracks" },
			{ name: "dr80", required: 80, text: "80 Driving Record", color: "#8ac926", colorName: "Lime" },
			{ name: "dr90", required: 90, text: "90 Driving Record", color: "#06d6a0", colorName: "Mint" },
			{ name: "dr100", required: 100, text: "100 Driving Record", effect: "sparkle", effectName: "Sparkle" },
		],
	},
	cleanDrives: {
		label: "Clean Drives",
		metric: "cleanDrives",
		milestones: [
			{ name: "cd1", required: 1, text: "First clean drive", color: "#6f4e37", colorName: "Coffee" },
			{ name: "cd3", required: 3, text: "3 clean drives", color: "#252525", colorName: "Jet Black" },
			{ name: "cd6", required: 6, text: "6 clean drives", pattern: "hearts", patternName: "Hearts" },
			{ name: "cd12", required: 12, text: "12 clean drives", effect: "clear-view", effectName: "Clear View" },
			{ name: "cd25", required: 25, text: "25 clean drives", color: "#d3d3ff", colorName: "Lavender" },
			{ name: "cd50", required: 50, text: "50 clean drives", color: "#ffc5d3", colorName: "Pastel Pink" },
			{ name: "cd100", required: 100, text: "100 clean drives", effect: "snow", effectName: "Snow" },
		],
	},
	oneOfEverything: {
		label: "One of Everything",
		metric: "oneOfEverything",
		milestones: [
			{ name: "ooe1", required: 1, text: "Every Stone Achievement", effect: "holographic-stone", effectName: "Holo Stone" },
			{ name: "ooe2", required: 2, text: "Every Iron Achievement", effect: "holographic-iron", effectName: "Holo Iron" },
			{ name: "ooe3", required: 3, text: "Every Bronze Achievement", effect: "holographic-bronze", effectName: "Holo Bronze" },
			{ name: "ooe4", required: 4, text: "Every Silver Achievement", effect: "holographic-silver", effectName: "Holo Silver" },
			{ name: "ooe5", required: 5, text: "Every Gold Achievement", effect: "holographic-gold", effectName: "Holo Gold" },
			{ name: "ooe6", required: 6, text: "Every Platinum Achievement", effect: "holographic-platinum", effectName: "Holo Platinum" },
			{ name: "ooe7", required: 7, text: "Every Diamond Achievement", effect: "holographic-diamond", effectName: "Holo Diamond" },
		],
	},
} as const;

type AchievementStats = Pick<
	Doc<"stats">,
	"games" | "lostGames" | "currentLosingStreak" | "sipsGiven" | "sipsReceived" | "drivingRecord" | "cleanDrives"
>;

export async function syncAchievementsForUser(
	ctx: MutationCtx,
	userId: Id<"users">,
	stats: AchievementStats | null,
) {
	const achievementDoc = await ctx.db
		.query("achievements")
		.withIndex("by_userId", (q) => q.eq("userId", userId))
		.unique();
	const earnedAchievements = achievementDoc?.achieved ?? [];
	const newAchievements: { category: string; name: string; date: string }[] = [];

	const { oneOfEverything, ...regularCategories } = achievementCategories;
	const earnedKeys = new Set(
		earnedAchievements.map(({ category, name }) => `${category}:${name}`),
	);

	for (const [category, definition] of Object.entries(regularCategories)) {
		const value = stats?.[definition.metric] ?? 0;

		for (const milestone of definition.milestones) {
			const key = `${category}:${milestone.name}`;

			if (value >= milestone.required && !earnedKeys.has(key)) {
				newAchievements.push({
					category,
					name: milestone.name,
					date: new Date().toISOString(),
				});
				earnedKeys.add(key);
			}
		}
	}

	for (const milestone of oneOfEverything.milestones) {
		const key = `oneOfEverything:${milestone.name}`;
		const rankIndex = milestone.required - 1;

		const hasEveryAchievement = Object.entries(regularCategories).every(
			([category, definition]) => {
				const requiredMilestone = definition.milestones[rankIndex];
				return requiredMilestone !== undefined &&
					earnedKeys.has(`${category}:${requiredMilestone.name}`);
			},
		);

		if (hasEveryAchievement && !earnedKeys.has(key)) {
			newAchievements.push({
				category: "oneOfEverything",
				name: milestone.name,
				date: new Date().toISOString(),
			});
			earnedKeys.add(key);
		}
	}

	if (newAchievements.length > 0) {
		if (achievementDoc) {
			await ctx.db.patch(achievementDoc._id, {
				achieved: [...earnedAchievements, ...newAchievements],
			});
		} else {
			await ctx.db.insert("achievements", { userId, achieved: newAchievements });
		}
	}

	const allEarnedAchievements = [...earnedAchievements, ...newAchievements];
	const cardDoc = await ctx.db
		.query("cards")
		.withIndex("by_userId", (q) => q.eq("userId", userId))
		.unique();
	const unlockedColors = new Set(cardDoc?.colors ?? []);
	const unlockedPatterns = new Set(cardDoc?.patterns ?? []);
	const unlockedEffects = new Set(cardDoc?.effects ?? []);

	for (const [category, definition] of Object.entries(achievementCategories)) {
		for (const milestone of definition.milestones) {
			const earned = allEarnedAchievements.some(
				(achievement) => achievement.category === category && achievement.name === milestone.name,
			);
			if (!earned) continue;

			if ("color" in milestone && milestone.color) unlockedColors.add(milestone.color);
			if ("pattern" in milestone && milestone.pattern) unlockedPatterns.add(milestone.pattern);
			if ("effect" in milestone && milestone.effect) unlockedEffects.add(milestone.effect);
		}
	}

	const colors = [...unlockedColors];
	const patterns = [...unlockedPatterns];
	const effects = [...unlockedEffects];

	if (cardDoc) {
		if (
			colors.length !== (cardDoc.colors ?? []).length ||
			patterns.length !== (cardDoc.patterns ?? []).length ||
			effects.length !== (cardDoc.effects ?? []).length ||
			colors.some((color, index) => color !== cardDoc.colors?.[index]) ||
			patterns.some((pattern, index) => pattern !== cardDoc.patterns?.[index]) ||
			effects.some((effect, index) => effect !== cardDoc.effects?.[index])
		) {
			await ctx.db.patch(cardDoc._id, { colors, patterns, effects });
		}
	} else {
		await ctx.db.insert("cards", {
			userId,
			backColor: "bg-blue-600",
			faceColor: "bg-white",
			colors,
			patterns,
			effects,
		});
	}

	return { newAchievements, colors, patterns, effects };
}

export const syncAchievements = mutation({
	args: {},
	handler: async (ctx) => {
		const userId = await getAuthUserId(ctx);
		if (!userId) throw new Error("Not authenticated");

		const stats = await ctx.db
			.query("stats")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.unique();

		return await syncAchievementsForUser(ctx, userId, stats);
	},
});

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
