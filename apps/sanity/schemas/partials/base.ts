import { format, parseISO } from "date-fns";
import { defineArrayMember, defineField, defineType } from "sanity";
import { ImageIcon } from "@sanity/icons/Image";

//Custom Editor for markdown paste
import input from "../../components/BlockEditor";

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
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: "ogImage",
			title: "Open Graph Override Image",
			type: "image",
			options: { hotspot: true },
			description:
				"Optional social share card image override. When empty, falls back to prewarmed OG cards or dynamically generated CodingCat.dev cards.",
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
			validation: (rule) => rule.required(),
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
			validation: (rule) => rule.required(),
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
