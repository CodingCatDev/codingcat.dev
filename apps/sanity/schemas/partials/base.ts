import { format, parseISO } from "date-fns";
import { defineArrayMember, defineField, defineType } from "sanity";
import { ImageIcon } from "@sanity/icons/Image";

//Custom Editor for markdown paste
import input from "../../components/BlockEditor";
import { SocialCoverPreviewInput } from "../../components/SocialCoverPreviewInput";

// Custom annotations
import externalLink from "../custom/externalLink";
import internalLink from "../custom/internalLink";

// Custom schemas (need imported in sanity.config.ts)
import codepen from "../custom/codepen";
import codesandbox from "../custom/codesandbox";
import html from "../custom/html";
import twitter from "../custom/twitter-embed";
import quote from "../custom/quote";
import swarmSimulator from "../custom/swarmSimulator";
import nanoBananaStudio from "../custom/nanoBananaStudio";
import tierList from "../custom/tierList";
import youtube from "../custom/youtube";
import youtubeShorts from "../custom/youtube-shorts";
import socialEmbed, {
	blueskyEmbed,
	githubGistEmbed,
	instagramEmbed,
	linkedinEmbed,
	mastodonEmbed,
	redditEmbed,
	threadsEmbed,
	tiktokEmbed,
} from "../custom/social-embed";

const baseType = defineType({
	name: "base",
	type: "object",
	fields: [
		defineField({
			name: "coverImage",
			title: "Cover Image",
			type: "image",
			options: { hotspot: true },
			description:
				"Master 16:9 cover (1920x1080 recommended, min 1280x720) framed inside a 1200x630 social-safe center zone. Option A2 Editorial Chalkboard + Real Studio style.",
			components: {
				input: SocialCoverPreviewInput,
			},
			validation: (rule) => [
				rule.required(),
				rule.custom(async (value, context) => {
					const ref = (value as { asset?: { _ref?: string } } | undefined)?.asset
						?._ref;
					if (!ref) return true;
					try {
						const dims = await context
							.getClient({ apiVersion: "2025-09-30" })
							.fetch<{ width?: number; height?: number } | null>(
								`*[_id == $id][0].metadata.dimensions`,
								{ id: ref },
							);
						if (dims?.width && dims?.height) {
							if (dims.width < 1280 || dims.height < 720) {
								return `Cover image must be at least 1280x720px (got ${dims.width}x${dims.height}; 1920x1080 recommended).`;
							}
						}
					} catch {
						// Ignore transient client lookup errors during offline schema extraction
					}
					return true;
				}),
				rule
					.custom(async (value, context) => {
						const ref = (value as { asset?: { _ref?: string } } | undefined)
							?.asset?._ref;
						if (!ref) return true;
						try {
							const dims = await context
								.getClient({ apiVersion: "2025-09-30" })
								.fetch<{ width?: number; height?: number } | null>(
									`*[_id == $id][0].metadata.dimensions`,
									{ id: ref },
								);
							if (dims?.width && dims?.height) {
								const ratio = dims.width / dims.height;
								if (dims.width < 1920 || dims.height < 1080) {
									return `1920x1080 recommended for YouTube and Retina covers (current ${dims.width}x${dims.height}).`;
								}
								if (ratio < 1.5 || ratio > 1.95) {
									return `Use 16:9 or 1.91:1 landscape framing for clean YouTube + 1200x630 social crops (ratio ${ratio.toFixed(2)}).`;
								}
							}
						} catch {
							// Ignore transient client lookup errors
						}
						return true;
					})
					.warning(),
			],
		}),
		defineField({
			name: "ogImage",
			title: "Open Graph Override Image",
			type: "image",
			options: { hotspot: true },
			components: {
				input: SocialCoverPreviewInput,
			},
			description:
				"Optional dedicated 1200x630 social preview override for X, LinkedIn, and Discord. When empty, CodingCat.dev uses coverImage cropped cleanly to 1200x630.",
		}),
		defineField({
			name: "date",
			title: "Publish Date",
			type: "datetime",
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "title",
			title: "Title",
			type: "string",
			validation: (rule) => [
				rule.required(),
				rule
					.custom((value) => {
						if (
							typeof value === "string" &&
							/\b(?:purrfect|boss node|skill tree)\b/i.test(value)
						) {
							return 'Avoid legacy boilerplate terms ("Purrfect", "Boss Node", "Skill Tree").';
						}
						return true;
					})
					.warning(),
			],
		}),
		defineField({
			name: "slug",
			title: "Slug",
			type: "slug",
			description: "A slug is required for the post to show up in the preview",
			options: {
				source: "title",
				maxLength: 96,
				isUnique: (value, context) => context.defaultIsUnique(value, context),
			},
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "excerpt",
			title: "Excerpt",
			type: "text",
			validation: (rule) => [
				rule.required(),
				rule
					.custom((value) => {
						if (
							typeof value === "string" &&
							/\b(?:purrfect|boss node|skill tree)\b/i.test(value)
						) {
							return 'Avoid legacy boilerplate terms ("Purrfect", "Boss Node", "Skill Tree").';
						}
						return true;
					})
					.warning(),
			],
		}),
		defineField({
			name: "featured",
			title: "Featured",
			type: "number",
		}),
		defineField({
			name: "content",
			title: "Content",
			type: "array",
			components: {
				input,
			},
			of: [
				defineArrayMember({
					type: "block",
					marks: {
						annotations: [
							defineArrayMember(externalLink),
							defineArrayMember(internalLink),
						],
					},
				}),
				//Plugins
				defineArrayMember({
					type: "image",
					title: "Image",
					icon: ImageIcon,
				}),
				defineArrayMember({
					type: "code",
					name: "code",
					title: "Code",
					options: {
						language: "typescript",
						withFilename: true,
					},
				}),
				//Custom Schemas
				defineArrayMember(youtube),
				defineArrayMember(youtubeShorts),
				defineArrayMember(codepen),
				defineArrayMember(codesandbox),
				defineArrayMember(twitter),
				defineArrayMember(socialEmbed),
				defineArrayMember(blueskyEmbed),
				defineArrayMember(linkedinEmbed),
				defineArrayMember(redditEmbed),
				defineArrayMember(tiktokEmbed),
				defineArrayMember(instagramEmbed),
				defineArrayMember(threadsEmbed),
				defineArrayMember(mastodonEmbed),
				defineArrayMember(githubGistEmbed),
				defineArrayMember(html),
				defineArrayMember(quote),
				defineArrayMember(swarmSimulator),
				defineArrayMember(nanoBananaStudio),
				defineArrayMember(tierList),
				defineArrayMember({ type: "table" }),
			],
		}),
	],
	preview: {
		select: {
			title: "title",
			_createdAt: "_createdAt",
			_updatedAt: "_updatedAt",
		},
		prepare({ title, _createdAt, _updatedAt }) {
			const subtitles = [
				_createdAt && `on ${format(parseISO(_createdAt), "LLL d, yyyy")}`,
				_updatedAt && `upd ${format(parseISO(_updatedAt), "LLL d, yyyy")}`,
			].filter(Boolean);

			return {
				title,
				subtitle: subtitles.join(" "),
			};
		},
	},
});
export default baseType;
