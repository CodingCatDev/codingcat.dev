import { defineField, defineType } from "sanity";

const swarmSimulatorType = defineType({
	name: "swarmSimulator",
	title: "Interactive Swarm Simulator (Gemini 4 Neon)",
	type: "object",
	fields: [
		defineField({
			name: "title",
			title: "Simulator Title",
			type: "string",
			initialValue: "Interactive Antigravity /swarm Simulator",
		}),
		defineField({
			name: "subtitle",
			title: "Subtitle / Scenario Summary",
			type: "string",
			initialValue:
				"Step through a live Gemini 4 Neon Coordinator, parallel Hydrogen Workers in isolated git worktrees, and a Verifier reject/pass loop.",
		}),
		defineField({
			name: "command",
			title: "Slash Command Prompt",
			type: "string",
			initialValue:
				"/swarm Add a typed /api/bookmarks endpoint with Astro parser, Zod validation, and integration tests",
		}),
		defineField({
			name: "ajNote",
			title: "AJ Callout Note",
			type: "string",
			initialValue:
				"Click any agent card or message board row to inspect its git worktree, thinking level, and live token cost.",
		}),
	],
	preview: {
		select: {
			title: "title",
			command: "command",
		},
		prepare({ title, command }) {
			return {
				title: `⚡ ${title || "Interactive Swarm Simulator"}`,
				subtitle: command || "/swarm multi-agent playback",
			};
		},
	},
});

export default swarmSimulatorType;
