import { defineField, defineType } from "sanity";

import baseType from "./base";
import authorType from "../documents/author";
import sponsorType from "../documents/sponsor";

import { input } from "../../components/YouTubePreview";

const content = defineType({
	...baseType,
	name: "content",
	type: "object",
	groups: [
		{
			name: "data",
			title: "Data Updates",
		},
	],
	fields: [
		...baseType.fields,
		defineField({
			name: "videoCloudinary",
			title: "Video",
			type: "file",
		}),
		defineField({
			name: "youtube",
			title: "YouTube",
			type: "string",
			components: {
				input,
			},
		}),
		defineField({
			name: "quickAnswer",
			title: "Quick Answer (AEO / GEO TL;DR)",
			type: "text",
			rows: 3,
			description:
				"40 to 70 word direct technical answer rendered directly below the H1 for readers and AI Answer Engines.",
			validation: (rule) =>
				rule
					.custom((value) => {
						if (typeof value === "string" && value.trim().length > 480) {
							return "Keep Quick Answer concise (40 to 70 words, under 480 characters) for clean AI passage extraction.";
						}
						return true;
					})
					.warning(),
		}),
		defineField({
			name: "testedOn",
			title: "Tested On (Versions, Date & Companion Repo)",
			type: "object",
			options: { collapsible: true, collapsed: true },
			description:
				"Concrete runtime versions, verification date, and companion GitHub repository tested by Alex.",
			fields: [
				defineField({
					name: "verifiedDate",
					title: "Verified Date",
					type: "date",
				}),
				defineField({
					name: "versions",
					title: "Tested Versions / Stack",
					type: "array",
					of: [{ type: "string" }],
				}),
				defineField({
					name: "repoUrl",
					title: "Companion GitHub Repo URL",
					type: "url",
				}),
			],
		}),
		defineField({
			name: "faqs",
			title: "Verified FAQs (Visible + FAQPage JSON-LD)",
			type: "array",
			options: { collapsible: true, collapsed: true },
			description:
				"Explicit Q&A pairs rendered visibly on the page and mirrored 1:1 in FAQPage structured data.",
			of: [
				{
					type: "object",
					name: "faqItem",
					fields: [
						defineField({
							name: "question",
							title: "Question",
							type: "string",
							validation: (rule) => rule.required(),
						}),
						defineField({
							name: "answer",
							title: "Answer",
							type: "text",
							rows: 3,
							validation: (rule) => rule.required(),
						}),
					],
				},
			],
		}),
		defineField({
			name: "transcript",
			title: "Transcript & Video Intelligence",
			type: "reference",
			to: [{ type: "transcript" }],
			group: "data",
			description:
				"Automated YouTube transcript, metadata, and video intelligence",
		}),
		defineField({
			name: "author",
			title: "Author",
			type: "array",
			of: [
				{
					type: "reference",
					to: [{ type: authorType.name }],
				},
			],
			initialValue: [
				{
					_type: "reference",
					_ref: "RIgC5r4TJ0hCGOzxHszD1w",
				},
			],
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "sponsor",
			title: "Sponsor",
			type: "array",
			of: [
				{
					type: "reference",
					to: [{ type: sponsorType.name }],
				},
			],
		}),
		defineField({
			name: "devto",
			title: "Dev.to",
			type: "url",
			group: "data",
		}),
		defineField({
			name: "hashnode",
			title: "Hashnode",
			type: "string",
			group: "data",
		}),
		defineField({
			name: "awsbuilder",
			title: "AWS Builder Center",
			type: "url",
			group: "data",
		}),
		defineField({
			name: "dailydev",
			title: "daily.dev Squad",
			type: "url",
			group: "data",
		}),
		defineField({
			name: "medium",
			title: "Medium",
			type: "url",
			group: "data",
		}),
		defineField({
			name: "reddit",
			title: "Reddit (r/CodingCatDev)",
			type: "url",
			group: "data",
		}),
		defineField({
			name: "tags",
			title: "Tags",
			description:
				"Topic, programming language, and company tags used for filtering and platform syndication (e.g., AWS Builder Center requires the AWS tag).",
			type: "array",
			of: [
				{
					type: "object",
					name: "tag",
					fields: [
						defineField({ name: "label", title: "Label", type: "string" }),
						defineField({ name: "value", title: "Value", type: "string" }),
					],
				},
			],
		}),
		defineField({
			name: "relatedVideo",
			title: "Related Video Deep Dive",
			description:
				"Optional explicit video shown in the 'Watch the Related Video Deep Dive' card when this document does not have its own primary YouTube video. Reference an existing Sanity document (Post, Podcast, Course, or Lesson) OR provide a custom YouTube URL, title, and description. If left blank, the site dynamically matches the best published video by tags and topics.",
			type: "object",
			options: { collapsible: true, collapsed: true },
			fields: [
				defineField({
					name: "reference",
					title: "Referenced Sanity Document (Post, Podcast, Course, or Lesson)",
					type: "reference",
					to: [
						{ type: "post" },
						{ type: "podcast" },
						{ type: "course" },
						{ type: "lesson" },
					],
				}),
				defineField({
					name: "youtube",
					title: "Custom YouTube URL Override",
					description:
						"Optional YouTube URL (used if no Sanity document is referenced, or to override the referenced document's YouTube link).",
					type: "string",
				}),
				defineField({
					name: "title",
					title: "Custom Video Title Override",
					type: "string",
				}),
				defineField({
					name: "description",
					title: "Custom Video Description Override",
					type: "text",
					rows: 2,
				}),
			],
		}),
		defineField({
			name: "relatedContent",
			title: "Curated Related Content (Posts, Podcasts & Courses)",
			description:
				"Optional curated related content items displayed at the bottom of the page. Any remaining slots are automatically filled using dynamic tag and topic matching.",
			type: "array",
			of: [
				{
					type: "reference",
					to: [{ type: "post" }, { type: "podcast" }, { type: "course" }],
				},
			],
		}),
		defineField({
			name: "syndications",
			title: "Syndications",
			type: "array",
			group: "data",
			of: [{ type: "reference", to: [{ type: "syndication" }] }],
			description: "Associated cross-platform syndication records (Dev.to, Hashnode, AWS Builder Center, etc.)",
			readOnly: true,
		}),
		defineField({
			name: "statistics",
			type: "object",
			group: "data",
			fields: [
				defineField({
					name: "youtube",
					type: "object",
					fields: [
						defineField({
							name: "commentCount",
							type: "number",
						}),
						defineField({
							name: "favoriteCount",
							type: "number",
						}),
						defineField({
							name: "likeCount",
							type: "number",
						}),
						defineField({
							name: "viewCount",
							type: "number",
						}),
					],
				}),
			],
		}),
		// Legacy fields retained as hidden/readOnly so existing production documents
		// do not trigger "Unknown fields found" warnings in Sanity Studio.
		defineField({
			name: "views",
			type: "number",
			hidden: true,
			readOnly: true,
		}),
		defineField({
			name: "ogTitle",
			type: "string",
			hidden: true,
			readOnly: true,
		}),
		defineField({
			name: "ogDescription",
			type: "text",
			hidden: true,
			readOnly: true,
		}),
		defineField({
			name: "twitterCardType",
			type: "string",
			hidden: true,
			readOnly: true,
		}),
		defineField({
			name: "noIndex",
			type: "boolean",
			hidden: true,
			readOnly: true,
		}),
	],
});

export default content;
