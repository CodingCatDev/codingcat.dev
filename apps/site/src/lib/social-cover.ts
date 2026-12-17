import { stegaClean } from "@sanity/client/stega";

export interface SocialImage {
	url: string;
	alt?: string;
	width?: number;
	height?: number;
}

export type OgStatus = "custom" | "site-fallback";

/**
 * Curated 2027 Option A2 site-wide social preview fallback (`1920x1080`,
 * framed inside a `1200x630` center-safe social share crop).
 */
export const DEFAULT_SITE_OG_IMAGE: Required<SocialImage> = {
	url: "/images/og/codingcat-2027-default.jpg",
	alt: "CodingCat.dev: AI-First Web Dev Courses, Podcasts, and Blog",
	width: 1920,
	height: 1080,
};

function cleanString(value: string | null | undefined): string | undefined {
	const cleaned = stegaClean(value)?.trim();
	return cleaned && cleaned.length > 0 ? cleaned : undefined;
}

/**
 * Infers the Open Graph MIME type from an image URL path or Sanity CDN `fm` param.
 */
export function inferOgImageType(
	rawUrl: string,
): "image/jpeg" | "image/png" | "image/webp" {
	const clean = cleanString(rawUrl) ?? "";
	try {
		const parsed = new URL(clean, "https://codingcat.dev");
		const fm = parsed.searchParams.get("fm")?.toLowerCase();
		const target = (fm || parsed.pathname).toLowerCase();
		if (target.endsWith("png") || target.endsWith(".png")) {
			return "image/png";
		}
		if (target.endsWith("webp") || target.endsWith(".webp")) {
			return "image/webp";
		}
	} catch {
		const lower = clean.toLowerCase();
		if (lower.includes(".png") || lower.includes("fm=png")) {
			return "image/png";
		}
		if (lower.includes(".webp") || lower.includes("fm=webp")) {
			return "image/webp";
		}
	}
	return "image/jpeg";
}

/**
 * Resolves the active social preview image without any runtime Satori generator:
 * 1. Explicit document or route `image` (`status: "custom"`)
 * 2. Sanity `settings.ogImage` (`status: "site-fallback"`)
 * 3. Static Option A2 site-wide fallback `DEFAULT_SITE_OG_IMAGE` (`status: "site-fallback"`)
 */
export function resolveSiteSocialImage({
	image,
	settingsOgImage,
	fallbackAlt,
}: {
	image?: SocialImage | null;
	settingsOgImage?: SocialImage | null;
	fallbackAlt?: string | null;
}): { image: SocialImage; status: OgStatus } {
	const customUrl = cleanString(image?.url);
	if (customUrl) {
		return {
			image: {
				url: customUrl,
				alt:
					cleanString(image?.alt) ??
					cleanString(fallbackAlt) ??
					DEFAULT_SITE_OG_IMAGE.alt,
				width: image?.width,
				height: image?.height,
			},
			status: "custom",
		};
	}

	const settingsUrl = cleanString(settingsOgImage?.url);
	if (settingsUrl) {
		return {
			image: {
				url: settingsUrl,
				alt:
					cleanString(settingsOgImage?.alt) ??
					cleanString(fallbackAlt) ??
					DEFAULT_SITE_OG_IMAGE.alt,
				width: settingsOgImage?.width ?? 1200,
				height: settingsOgImage?.height ?? 630,
			},
			status: "site-fallback",
		};
	}

	return {
		image: {
			url: DEFAULT_SITE_OG_IMAGE.url,
			alt: cleanString(fallbackAlt) ?? DEFAULT_SITE_OG_IMAGE.alt,
			width: DEFAULT_SITE_OG_IMAGE.width,
			height: DEFAULT_SITE_OG_IMAGE.height,
		},
		status: "site-fallback",
	};
}
