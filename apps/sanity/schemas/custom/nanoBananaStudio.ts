import { defineField, defineType } from "sanity";

const nanoBananaStudioType = defineType({
	name: "nanoBananaStudio",
	title: "Interactive Nano Banana 3 Layer & SVG Studio",
	type: "object",
	fields: [
		defineField({
			name: "title",
			title: "Studio Title",
			type: "string",
			initialValue: "Interactive Nano Banana 3 Layer & SVG Studio",
		}),
		defineField({
			name: "subtitle",
			title: "Subtitle / Scenario Summary",
			type: "string",
			initialValue:
				"Inspect 3-to-6 registered RGBA layers in 3D, swap Layer 0 backgrounds, live-edit layered SVG text, test alpha < 16 threshold cleanup, paint binary hard masks, or run live with your own Gemini API key.",
		}),
		defineField({
			name: "ajNote",
			title: "AJ Callout Note",
			type: "string",
			initialValue:
				"Start in Instant Demo Mode at $0 cost, then toggle Live API Mode (BYOK) to run real gemini-nano-banana-3 calls against your own scene.",
		}),
		defineField({
			name: "repoUrl",
			title: "Starter Repository URL",
			type: "url",
			initialValue: "https://github.com/CodingCatDev/nano-banana-3-layers-starter",
		}),
	],
	preview: {
		select: {
			title: "title",
			repoUrl: "repoUrl",
		},
		prepare({ title, repoUrl }) {
			return {
				title: `🍌 ${title || "Interactive Nano Banana 3 Studio"}`,
				subtitle: repoUrl || "gemini-nano-banana-3 layers & SVG studio",
			};
		},
	},
});

export default nanoBananaStudioType;
