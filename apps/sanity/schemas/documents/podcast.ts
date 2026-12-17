import { FaPodcast } from "react-icons/fa";
import { format, parseISO } from "date-fns";
import { defineField, defineType } from "sanity";

import contentType from "../partials/content";
import podcastType from "./podcastType";
import guestType from "./guest";
import authorType from "./author";

export default defineType({
	...contentType,
	name: "podcast",
	title: "Podcast",
	icon: FaPodcast,
	type: "document",
	groups: [
		...(contentType.groups || []),
		{
			name: "podcast",
			title: "Podcast Details",
		},
	],
	fields: [
		...contentType.fields,
		defineField({
			name: "workflowStage",
			title: "Post-Production Workflow Stage",
			type: "string",
			group: "podcast",
			options: {
				list: [
					{ title: "Recorded (Raw Session)", value: "recorded" },
					{ title: "In Editing / Post-Production", value: "editing" },
					{ title: "Rough Cut / Guest Review", value: "guest_review" },
					{ title: "Ready to Publish", value: "ready_to_publish" },
					{ title: "Published", value: "published" },
				],
			},
			initialValue: "editing",
		}),
		defineField({
			name: "bookingRef",
			title: "Linked Booking Document ID",
			type: "string",
			group: "podcast",
			description: "Document ID of the originating booking (for example, private.booking-...).",
		}),
		defineField({
			name: "roughCutNotes",
			title: "Post-Production & Scrub Notes",
			type: "text",
			group: "podcast",
			description: "Internal and guest/PR edit notes (such as visual cuts or PII checks) before publishing.",
		}),
		defineField({
			name: "podcastType",
			title: "Podcast Type",
			type: "reference",
			group: "podcast",
			to: [{ type: podcastType.name }],
			hidden: ({ value }) => value === undefined,
			readOnly: true,
		}),
		defineField({
			name: "episodeNumber",
			title: "Episode Number",
			type: "number",
			group: "podcast",
			description:
				"Continuous episode number across all CodingCat.dev Podcast Episodes (replaces deprecated Season + Episode).",
			validation: (rule) => [rule.min(1).integer()],
		}),
		defineField({
			name: "season",
			title: "Season (Deprecated)",
			type: "number",
			group: "podcast",
			readOnly: true,
			deprecated: {
				reason:
					"Seasons are retired to align with our single YouTube playlist and continuous episode feed. Use Episode Number instead.",
			},
			validation: (rule) => [rule.min(0), rule.max(10), rule.integer()],
		}),
		defineField({
			name: "episode",
			title: "Legacy Season Episode (Deprecated)",
			type: "number",
			group: "podcast",
			readOnly: true,
			deprecated: {
				reason:
					"Legacy per-season episode number. Use continuous Episode Number instead.",
			},
			validation: (rule) => [rule.min(0), rule.max(1000), rule.integer()],
		}),
		defineField({
			name: "recordingDate",
			title: "Recording Date",
			type: "datetime",
			group: "podcast",
			validation: (rule) => [rule.required()],
		}),
		defineField({
			name: "guest",
			title: "Guest(s)",
			type: "array",
			group: "podcast",
			of: [
				{
					type: "reference",
					to: [{ type: guestType.name }],
				},
			],
			validation: (rule) => [rule.required()],
		}),
		defineField({
			name: "pick",
			title: "Pick(s)",
			type: "array",
			group: "podcast",
			of: [
				{
					type: "object",
					fields: [
						defineField({
							name: "user",
							title: "Author or Guest",
							type: "reference",
							to: [{ type: guestType.name }, { type: authorType.name }],
							validation: (rule) => [rule.required()],
						}),
						defineField({
							name: "name",
							title: "Pick Name",
							type: "string",
							validation: (rule) => [rule.required()],
						}),
						defineField({
							name: "site",
							title: "Pick Url",
							type: "url",
						}),
					],
					preview: {
						select: {
							title: "user.title",
							name: "name",
							site: "site",
						},
						prepare({ title, name, site }) {
							const subtitles = [name, ` - ${site}`].filter(Boolean);
							return {
								title,
								subtitle: subtitles.join(" "),
							};
						},
					},
				},
			],
		}),
		defineField({
			name: "spotify",
			title: "Spotify",
			type: "podcastRssEpisode",
			group: "podcast",
		}),
		defineField({
			name: "listenLinks",
			title: "Listen Links",
			type: "object",
			group: "podcast",
			description: "Multi-platform listen links",
			fields: [
				defineField({
					name: "youtube",
					title: "YouTube",
					type: "string",
				}),
				defineField({
					name: "spotify",
					title: "Spotify",
					type: "string",
				}),
				defineField({
					name: "apple",
					title: "Apple Podcasts",
					type: "string",
				}),
				defineField({
					name: "overcast",
					title: "Overcast",
					type: "string",
				}),
				defineField({
					name: "pocketCasts",
					title: "Pocket Casts",
					type: "string",
				}),
				defineField({
					name: "castbox",
					title: "Castbox",
					type: "string",
				}),
				defineField({
					name: "castro",
					title: "Castro",
					type: "string",
				}),
				defineField({
					name: "rss",
					title: "RSS",
					type: "string",
				}),
			],
		}),
	],
	orderings: [
		{
			title: "Episode Number New",
			name: "episodeNumberDesc",
			by: [{ field: "episodeNumber", direction: "desc" }],
		},
		{
			title: "Episode Number Old",
			name: "episodeNumberAsc",
			by: [{ field: "episodeNumber", direction: "asc" }],
		},
		{
			title: "Legacy Season Episode New",
			name: "seasonDesc",
			by: [
				{ field: "season", direction: "desc" },
				{ field: "episode", direction: "desc" },
			],
		},
		{
			title: "Legacy Season Episode Old",
			name: "seasonAsc",
			by: [
				{ field: "season", direction: "asc" },
				{ field: "episode", direction: "asc" },
			],
		},
	],
	preview: {
		...contentType.preview,
		select: {
			...contentType.preview?.select,
			episodeNumber: "episodeNumber",
			episode: "episode",
			season: "season",
		},
		prepare({ title, _createdAt, _updatedAt, episodeNumber, episode, season }) {
			const subtitles = [
				_createdAt && `on ${format(parseISO(_createdAt), "LLL d, yyyy")}`,
				_updatedAt && `updated ${format(parseISO(_updatedAt), "LLL d, yyyy")}`,
			].filter(Boolean);

			const prefix =
				episodeNumber != null
					? `#${episodeNumber}`
					: season != null && episode != null
						? `S${season}E${episode}`
						: "";

			return {
				title: prefix ? `${prefix} - ${title}` : `${title}`,
				subtitle: subtitles.join(" "),
			};
		},
	},
});
