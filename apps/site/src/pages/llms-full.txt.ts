import type { APIRoute } from "astro";
import { defineQuery } from "groq";

export const prerender = false;

const llmsFullQuery = defineQuery(`
	*[
		_type in ["course", "post", "podcast"] &&
		!(_id in path("drafts.**")) &&
		defined(slug.current) &&
		coalesce(archived, false) != true &&
		(_type != "course" || defined(youtube) || count(sections[].lesson) > 0)
	] | order(coalesce(date, _createdAt) desc) [0...130] {
		_type,
		"title": coalesce(title, "Untitled"),
		"slug": slug.current,
		excerpt,
		quickAnswer,
		youtube,
		"date": coalesce(date, _createdAt)
	}
`);

export const GET: APIRoute = async ({ locals }) => {
	const origin = locals.siteUrl.origin;

	let items: Array<{
		_type: string;
		title: string;
		slug: string;
		excerpt?: string | null;
		quickAnswer?: string | null;
		youtube?: string | null;
		date?: string | null;
	}> = [];

	try {
		items = (await locals.sanity.fetchPublished(llmsFullQuery)) ?? [];
	} catch (err) {
		console.warn("Failed to fetch documents for llms-full.txt:", err);
	}

	const courses = items.filter((i) => i._type === "course");
	const posts = items.filter((i) => i._type === "post");
	const podcasts = items.filter((i) => i._type === "podcast");

	let content = `# CodingCat.dev Complete LLM Directory

> Full technical content directory of CodingCat.dev curated video courses, architecture deep dives, developer utilities, and podcast episodes. For high-level summary and APIs, see ${origin}/llms.txt.

## Machine Interfaces
- API Catalog: ${origin}/.well-known/api-catalog
- MCP Server Card: ${origin}/.well-known/mcp/server-card.json
- MCP Streamable Endpoint: ${origin}/api/mcp
- Search Endpoint: ${origin}/api/search?q={query}
- Markdown Negotiation: Send \`Accept: text/markdown\` on any URL.

## Developer Hub & Utilities
- [Developer Picks Vault](${origin}/picks): Community and guest tooling picks with companion podcast video episodes.
- [Structured Learning Paths](${origin}/paths): Curated progression across Google Web AI, Cloudflare Workers, and Sanity Content OS.
- [Browser vs. Edge AI Latency Benchmarker](${origin}/tools/ai-latency): Live latency test for Chrome Gemini Nano, Cloudflare Clairic, and Gemini Decision 2.
- [Verified Starter Kits & Code Repos](${origin}/starters): Public CodingCatDev GitHub starter templates with companion builds.
- [Searchable Podcast Transcripts](${origin}/transcripts): Timestamped chapter and episode transcript archive.
- [System Architecture Diagrams](${origin}/diagrams): Native Mermaid and 2027 reference stack diagrams.

## Active Curated Courses
`;

	for (const course of courses) {
		const url = `${origin}/course/${course.slug}`;
		const summary = (course.quickAnswer || course.excerpt || "")
			.replace(/\s+/g, " ")
			.trim();
		content += `- [${course.title}](${url}.md)${summary ? `: ${summary}` : ""}${course.youtube ? ` (Video: ${course.youtube})` : ""}\n`;
	}

	content += "\n## Recent Blog Posts & Tutorials\n";

	for (const post of posts) {
		const url = `${origin}/post/${post.slug}`;
		const summary = (post.quickAnswer || post.excerpt || "")
			.replace(/\s+/g, " ")
			.trim();
		content += `- [${post.title}](${url}.md)${summary ? `: ${summary}` : ""}${post.youtube ? ` (Video: ${post.youtube})` : ""}\n`;
	}

	content += "\n## Recent Podcasts & Interviews\n";

	for (const ep of podcasts) {
		const url = `${origin}/podcast/${ep.slug}`;
		const summary = (ep.quickAnswer || ep.excerpt || "")
			.replace(/\s+/g, " ")
			.trim();
		content += `- [${ep.title}](${url}.md)${summary ? `: ${summary}` : ""}${ep.youtube ? ` (Video: ${ep.youtube})` : ""}\n`;
	}

	return new Response(content, {
		headers: {
			"content-type": "text/plain; charset=utf-8",
			"cache-control": "public, max-age=3600, s-maxage=86400",
			Vary: "Accept",
			Link: `<${origin}/llms.txt>; rel="canonical", <${origin}/.well-known/api-catalog>; rel="api-catalog"`,
		},
	});
};
