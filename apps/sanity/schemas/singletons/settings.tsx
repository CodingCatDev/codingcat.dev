import { CogIcon } from "@sanity/icons/Cog";
import { defineArrayMember, defineField, defineType } from "sanity";
import { SocialCoverPreviewInput } from "../../components/SocialCoverPreviewInput";

export default defineType({
	name: "settings",
	title: "Settings",
	type: "document",
	icon: CogIcon,
	fields: [
		defineField({
			name: "title",
			description: "This field is the title of your blog.",
			title: "Title",
			type: "string",
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "description",
			description:
				"Used both for the <meta> description tag for SEO, and the blog subheader.",
			title: "Description",
			type: "array",
			of: [
				defineArrayMember({
					type: "block",
					options: {},
					styles: [],
					lists: [],
					marks: {
						decorators: [],
						annotations: [
							defineField({
								type: "object",
								name: "link",
								fields: [
									{
										type: "string",
										name: "href",
										title: "URL",
										validation: (rule) => rule.required(),
									},
								],
							}),
						],
					},
				}),
			],
		}),
		defineField({
			name: "navLinks",
			description:
				"This is an array of links that will be displayed at the top of the page.",
			title: "Nav Links",
			type: "array",
			of: [
				defineArrayMember({
					type: "object",
					fields: [
						{
							name: "title",
							type: "string",
							title: "Title",
							validation: (rule) => rule.required(),
						},
						{
							name: "path",
							type: "string",
							title: "Link Path",
							initialValue: "/",
							validation: (rule) => rule.required(),
						},
						{
							name: "sideOnly",
							type: "boolean",
							title: "Show on Side Drawer Only",
						},
					],
				}),
			],
		}),
		defineField({
			name: "ogImage",
			title: "Default Site-Wide Social Cover (2027 Fallback)",
			type: "image",
			options: { hotspot: true },
			components: {
				input: SocialCoverPreviewInput,
			},
			description:
				"Last-resort 1200x630 Option A2 social share image used only when a page has no custom ogImage or coverImage.",
		}),
	],
	preview: {
		prepare() {
			return {
				title: "Settings",
			};
		},
	},
});
