import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

export const DEFAULT_PROJECT_ID = "hfh83o0w";
export const DEFAULT_MEDIA_LIBRARY_ID = "mlttp0BZbCpV";

const FOLDER_IDS = {
	production: {
		editorial: "dir-production-editorial",
		guest: "dir-production-guests",
		sponsor: "dir-production-sponsors",
		"portal-vault": "dir-production-portal-vault",
	},
	dev: {
		editorial: "dir-dev-editorial",
		guest: "dir-dev-guests",
		sponsor: "dir-dev-sponsors",
		"portal-vault": "dir-dev-portal-vault",
	},
};

function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

export function resolveMediaLibraryToken(rootDir = process.cwd()) {
	const direct =
		process.env.SANITY_MEDIA_LIBRARY_TOKEN ||
		process.env.SANITY_TOKEN ||
		process.env.SANITY_API_WRITE_TOKEN ||
		process.env.SANITY_AUTH_TOKEN;
	if (direct) return direct.trim().replace(/^["']|["']$/g, "");

	const envFiles = [
		path.join(rootDir, ".env"),
		path.join(os.homedir(), "codingcat-social-agent/.env"),
	];
	for (const file of envFiles) {
		if (!fs.existsSync(file)) continue;
		const raw = fs.readFileSync(file, "utf8");
		const m =
			raw.match(/^SANITY_MEDIA_LIBRARY_TOKEN=(.+)$/m) ||
			raw.match(/^SANITY_TOKEN=(.+)$/m) ||
			raw.match(/^SANITY_API_WRITE_TOKEN=(.+)$/m) ||
			raw.match(/^SANITY_AUTH_TOKEN=(.+)$/m);
		if (m?.[1]) return m[1].trim().replace(/^["']|["']$/g, "");
	}

	const cliConfig = path.join(os.homedir(), ".config/sanity/config.json");
	if (fs.existsSync(cliConfig)) {
		try {
			const parsed = JSON.parse(fs.readFileSync(cliConfig, "utf8"));
			if (parsed?.authToken) return String(parsed.authToken).trim();
		} catch {
			// Ignore malformed CLI config
		}
	}

	return "";
}

/**
 * Uploads an image buffer directly to Sanity Media Library (`mlttp0BZbCpV`),
 * attaches `aspects.metadata`, links it to the requested Sanity dataset(s),
 * and returns a ready-to-save Sanity image field object with both `asset` and `media` GDR.
 */
export async function uploadImageToMediaLibrary({
	buffer,
	filename,
	token = resolveMediaLibraryToken(),
	projectId = process.env.SANITY_PROJECT_ID ||
		process.env.SANITY_STUDIO_PROJECT_ID ||
		DEFAULT_PROJECT_ID,
	mediaLibraryId = process.env.SANITY_MEDIA_LIBRARY_ID ||
		DEFAULT_MEDIA_LIBRARY_ID,
	dataset = "production",
	linkDatasets = [dataset],
	category = "editorial",
	visibility = "public",
	title,
	description = "",
	altText = "",
	docType = "post",
	partnerSlug = "",
	tags = [],
}) {
	if (!token) {
		throw new Error(
			"Missing Sanity Media Library token (set SANITY_TOKEN or SANITY_MEDIA_LIBRARY_TOKEN).",
		);
	}
	if (!buffer || buffer.length === 0) {
		throw new Error(`Empty image buffer for ${filename}`);
	}

	const envKey = dataset === "dev" ? "dev" : "production";
	const folderId = FOLDER_IDS[envKey]?.[category] || FOLDER_IDS[envKey].editorial;

	const uploadQuery = new URLSearchParams({
		filename,
		autoGenerateTitle: "true",
		parent: folderId,
	});
	const uploadUrl = `https://api.sanity.io/v2024-06-24/media-libraries/${mediaLibraryId}/upload?${uploadQuery.toString()}`;
	const uploadRes = await fetch(uploadUrl, {
		method: "POST",
		headers: {
			Accept: "application/json",
			"Content-Type": "application/x-www-form-urlencoded",
			Authorization: `Bearer ${token}`,
		},
		body: buffer,
	});

	if (!uploadRes.ok) {
		throw new Error(
			`Media Library upload failed (${uploadRes.status}): ${await uploadRes.text()}`,
		);
	}

	const uploadJson = await uploadRes.json();
	const mediaLibraryAssetId = uploadJson?.asset?._id;
	const assetInstanceId = uploadJson?.assetInstance?._id;
	if (!mediaLibraryAssetId || !assetInstanceId) {
		throw new Error(
			`Media Library upload returned incomplete IDs: ${JSON.stringify(uploadJson)}`,
		);
	}

	// Patch aspects.metadata and folder parent
	await fetch(
		`https://api.sanity.io/v2024-06-24/media-libraries/${mediaLibraryId}/mutate`,
		{
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				mutations: [
					{
						patch: {
							id: mediaLibraryAssetId,
							setIfMissing: { aspects: {} },
							set: {
								parent: { _type: "reference", _ref: folderId },
								"aspects.metadata": {
									environment: envKey,
									visibility,
									category,
									partnerSlug,
									docType,
									title: title || filename,
									description,
									altText: altText || title || filename,
									originalFilename: filename,
									tags,
								},
							},
						},
					},
				],
			}),
		},
	).catch(() => null);

	// Link the Media Library asset to each target dataset with exponential backoff
	const linkedAssetIds = {};
	for (const targetDataset of Array.from(new Set(linkDatasets))) {
		const linkUrl = `https://${projectId}.api.sanity.io/v2025-02-19/assets/media-library-link/${targetDataset}`;
		let linkedDocId = null;
		let lastError = "";
		for (let attempt = 0; attempt <= 5; attempt++) {
			const linkRes = await fetch(linkUrl, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					mediaLibraryId,
					assetInstanceId,
					assetId: mediaLibraryAssetId,
				}),
			});
			if (linkRes.ok) {
				const linkJson = await linkRes.json();
				linkedDocId = linkJson?.document?._id || null;
				break;
			}
			lastError = `${linkRes.status}: ${await linkRes.text()}`;
			if (
				(lastError.includes("not ready") ||
					linkRes.status === 409 ||
					linkRes.status === 425 ||
					linkRes.status === 503) &&
				attempt < 5
			) {
				await sleep(1000 * 2 ** attempt);
				continue;
			}
			break;
		}
		if (!linkedDocId) {
			throw new Error(
				`Failed to link Media Library asset ${mediaLibraryAssetId} to dataset "${targetDataset}": ${lastError}`,
			);
		}
		linkedAssetIds[targetDataset] = linkedDocId;
	}

	const primaryAssetId = linkedAssetIds[dataset] || Object.values(linkedAssetIds)[0];
	const mediaGdr = {
		_type: "globalDocumentReference",
		_ref: `media-library:${mediaLibraryId}:${mediaLibraryAssetId}`,
		_weak: true,
	};

	return {
		mediaLibraryId,
		mediaLibraryAssetId,
		assetInstanceId,
		folderId,
		linkedAssetIds,
		imageField: {
			_type: "image",
			...(altText ? { alt: altText } : {}),
			asset: {
				_type: "reference",
				_ref: primaryAssetId,
			},
			media: mediaGdr,
		},
	};
}
