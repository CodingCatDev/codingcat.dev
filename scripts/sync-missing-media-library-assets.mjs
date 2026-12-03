#!/usr/bin/env node
/**
 * Migrates any published post/podcast coverImage or inline content image that is
 * missing a Sanity Media Library `media` globalDocumentReference into Media Library
 * (`mlttp0BZbCpV` under `/Production/Editorial`), links it to `production` and `dev`,
 * and patches the documents so Media Library CDN URLs return HTTP 200 everywhere.
 */
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import {
	DEFAULT_MEDIA_LIBRARY_ID,
	DEFAULT_PROJECT_ID,
	resolveMediaLibraryToken,
	uploadImageToMediaLibrary,
} from "./lib/media-library-upload.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const PROJECT_ID =
	process.env.SANITY_PROJECT_ID ||
	process.env.SANITY_STUDIO_PROJECT_ID ||
	DEFAULT_PROJECT_ID;
const MEDIA_LIBRARY_ID =
	process.env.SANITY_MEDIA_LIBRARY_ID || DEFAULT_MEDIA_LIBRARY_ID;
const TOKEN = resolveMediaLibraryToken(rootDir);

if (!TOKEN) {
	console.error("Missing SANITY_TOKEN / SANITY_MEDIA_LIBRARY_TOKEN.");
	process.exit(1);
}

async function querySanity(dataset, groq) {
	const url = `https://${PROJECT_ID}.api.sanity.io/v2025-09-30/data/query/${dataset}?query=${encodeURIComponent(groq)}`;
	const res = await fetch(url, {
		headers: { Authorization: `Bearer ${TOKEN}` },
	});
	if (!res.ok) {
		throw new Error(`Query failed (${res.status}): ${await res.text()}`);
	}
	return (await res.json()).result;
}

async function mutateSanity(dataset, mutations) {
	const url = `https://${PROJECT_ID}.api.sanity.io/v2025-09-30/data/mutate/${dataset}`;
	const res = await fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${TOKEN}`,
		},
		body: JSON.stringify({ mutations }),
	});
	if (!res.ok) {
		throw new Error(`Mutate failed (${res.status}): ${await res.text()}`);
	}
	return res.json();
}

function assetRefToCdnFilename(assetRef) {
	// image-<hash>-<w>x<h>-<ext> -> <hash>-<w>x<h>.<ext>
	const m = String(assetRef || "").match(/^image-([a-f0-9]+-\d+x\d+)-([a-z0-9]+)$/i);
	if (!m) return null;
	return `${m[1]}.${m[2]}`;
}

async function migrateAssetRef({ assetRef, doc, altText }) {
	const cdnFile = assetRefToCdnFilename(assetRef);
	if (!cdnFile) {
		throw new Error(`Unrecognized image asset ref: ${assetRef}`);
	}

	const assetMeta = await querySanity(
		"production",
		`*[_id == "${assetRef}"][0]{ originalFilename, url }`,
	);
	const sourceUrl =
		assetMeta?.url ||
		`https://cdn.sanity.io/images/${PROJECT_ID}/production/${cdnFile}`;
	const filename = assetMeta?.originalFilename || cdnFile;

	const downloadRes = await fetch(sourceUrl);
	if (!downloadRes.ok) {
		throw new Error(`Failed downloading ${sourceUrl}: ${downloadRes.status}`);
	}
	const buffer = Buffer.from(await downloadRes.arrayBuffer());

	const uploaded = await uploadImageToMediaLibrary({
		buffer,
		filename,
		token: TOKEN,
		projectId: PROJECT_ID,
		mediaLibraryId: MEDIA_LIBRARY_ID,
		dataset: "production",
		linkDatasets: ["production", "dev"],
		category: "editorial",
		visibility: "public",
		title: altText || doc.title || filename,
		altText: altText || doc.title || filename,
		docType: doc._type,
		partnerSlug: doc.slug || "",
	});

	// Verify Media Library CDN returns HTTP 200
	const linkedCdnFile = assetRefToCdnFilename(uploaded.linkedAssetIds.production) || cdnFile;
	const mlCdnUrl = `https://cdn.sanity.io/media-libraries/${MEDIA_LIBRARY_ID}/images/${linkedCdnFile}?w=1280&fit=max&auto=format`;
	const checkRes = await fetch(mlCdnUrl, { method: "HEAD" });
	console.log(
		`  ✓ Uploaded ${filename} -> ${uploaded.imageField.media._ref} (ML CDN HTTP ${checkRes.status})`,
	);

	return uploaded;
}

async function run() {
	const docs = await querySanity(
		"production",
		`*[_type in ["post", "podcast"] && !(_id in path("drafts.**")) && (
			(defined(coverImage.asset._ref) && !defined(coverImage.media._ref)) ||
			count(content[_type == "image" && defined(asset._ref) && !defined(media._ref)]) > 0
		)] | order(_createdAt desc) {
			_id,
			_type,
			title,
			"slug": slug.current,
			coverImage,
			content
		}`,
	);

	console.log(`Found ${docs.length} published document(s) with images outside Media Library.`);

	for (const doc of docs) {
		console.log(`\nProcessing [${doc._type}] ${doc.slug} (${doc._id})`);
		const prodSet = {};
		const devSet = {};

		if (doc.coverImage?.asset?._ref && !doc.coverImage?.media?._ref) {
			const uploaded = await migrateAssetRef({
				assetRef: doc.coverImage.asset._ref,
				doc,
				altText: doc.coverImage.alt || doc.title,
			});
			prodSet["coverImage.asset"] = {
				_type: "reference",
				_ref: uploaded.linkedAssetIds.production,
			};
			prodSet["coverImage.media"] = uploaded.imageField.media;
			devSet["coverImage.asset"] = {
				_type: "reference",
				_ref: uploaded.linkedAssetIds.dev,
			};
			devSet["coverImage.media"] = uploaded.imageField.media;
		}

		if (Array.isArray(doc.content)) {
			for (const block of doc.content) {
				if (
					block?._type === "image" &&
					block?.asset?._ref &&
					!block?.media?._ref &&
					block?._key
				) {
					const uploaded = await migrateAssetRef({
						assetRef: block.asset._ref,
						doc,
						altText: block.alt || doc.title,
					});
					prodSet[`content[_key=="${block._key}"].asset`] = {
						_type: "reference",
						_ref: uploaded.linkedAssetIds.production,
					};
					prodSet[`content[_key=="${block._key}"].media`] =
						uploaded.imageField.media;
					devSet[`content[_key=="${block._key}"].asset`] = {
						_type: "reference",
						_ref: uploaded.linkedAssetIds.dev,
					};
					devSet[`content[_key=="${block._key}"].media`] =
						uploaded.imageField.media;
				}
			}
		}

		if (Object.keys(prodSet).length > 0) {
			await mutateSanity("production", [
				{ patch: { id: doc._id, set: prodSet } },
			]);
			console.log(`  ✓ Patched production doc ${doc._id} (${Object.keys(prodSet).length / 2} image(s))`);

			// Patch dev doc if it exists
			const devExists = await querySanity(
				"dev",
				`defined(*[_id == "${doc._id}"][0]._id)`,
			);
			if (devExists) {
				await mutateSanity("dev", [{ patch: { id: doc._id, set: devSet } }]);
				console.log(`  ✓ Patched dev doc ${doc._id}`);
			}
		}
	}

	console.log("\nDone migrating missing Media Library assets.");
}

run().catch((err) => {
	console.error("Migration failed:", err);
	process.exit(1);
});
