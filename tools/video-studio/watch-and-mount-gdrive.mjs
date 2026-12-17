#!/usr/bin/env node
/**
 * Watches `/uploads/.google-workspace-token.json` inside `postiz` container and
 * `/home/alex/codingcat-social-agent/.google-workspace-token.json`.
 * Configures rclone `gdrive:` and mounts `/home/alex/GoogleDrive` automatically.
 */

import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const TOKEN_FILE = "/home/alex/codingcat-social-agent/.google-workspace-token.json";
const RCLONE_CONF_DIR = "/home/alex/.config/rclone";
const RCLONE_CONF = path.join(RCLONE_CONF_DIR, "rclone.conf");
const MOUNT_DIR = "/home/alex/GoogleDrive";
const RCLONE_BIN = "/home/alex/codingcat-social-agent/bin/rclone";

const compose = fs.readFileSync("/opt/postiz/docker-compose.yaml", "utf8");
const CLIENT_ID = compose.match(/YOUTUBE_CLIENT_ID:\s*['"]?([^'"\s]+)/)?.[1] || "";
const CLIENT_SECRET = compose.match(/YOUTUBE_CLIENT_SECRET:\s*['"]?([^'"\s]+)/)?.[1] || "";

function syncTokenFromPostizContainer() {
	try {
		const containerJson = execFileSync(
			"docker",
			["exec", "postiz", "cat", "/uploads/.google-workspace-token.json"],
			{ encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
		);
		const parsed = JSON.parse(containerJson);
		if (parsed.refresh_token) {
			const current = fs.existsSync(TOKEN_FILE)
				? JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8"))
				: {};
			if (
				parsed.savedAt !== current.savedAt ||
				parsed.refresh_token !== current.refresh_token ||
				parsed.scope !== current.scope
			) {
				fs.writeFileSync(TOKEN_FILE, JSON.stringify(parsed, null, 2), "utf8");
				console.log(`[gdrive-watcher] Updated ${TOKEN_FILE} with scope: ${parsed.scope}`);
				return { updated: true, token: parsed };
			}
		}
	} catch {}
	const current = fs.existsSync(TOKEN_FILE)
		? JSON.parse(fs.readFileSync(TOKEN_FILE, "utf8"))
		: null;
	return { updated: false, token: current };
}

async function writeRcloneConfigAndMount(tokenObj) {
	if (!tokenObj || !tokenObj.refresh_token) return;

	// Refresh access_token to get a valid expiry for rclone
	const res = await fetch("https://oauth2.googleapis.com/token", {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body: new URLSearchParams({
			client_id: CLIENT_ID,
			client_secret: CLIENT_SECRET,
			refresh_token: tokenObj.refresh_token,
			grant_type: "refresh_token",
		}),
	});
	const refreshed = await res.json();
	const accessToken = refreshed.access_token || tokenObj.access_token;
	const expiry = new Date(Date.now() + 3500 * 1000).toISOString();
	const hasFullDrive = (tokenObj.scope || "").split(" ").includes("https://www.googleapis.com/auth/drive");

	const rcloneToken = JSON.stringify({
		access_token: accessToken,
		token_type: "Bearer",
		refresh_token: tokenObj.refresh_token,
		expiry,
	});

	fs.mkdirSync(RCLONE_CONF_DIR, { recursive: true });
	fs.mkdirSync(MOUNT_DIR, { recursive: true });

	const confContent = `[gdrive]
type = drive
client_id = ${CLIENT_ID}
client_secret = ${CLIENT_SECRET}
scope = ${hasFullDrive ? "drive" : "drive.readonly"}
token = ${rcloneToken}
team_drive = 
`;
	fs.writeFileSync(RCLONE_CONF, confContent, "utf8");

	// Unmount existing if remounting with upgraded scope
	try {
		execFileSync("fusermount", ["-uz", MOUNT_DIR], { stdio: "ignore" });
	} catch {}

	const child = spawn(
		RCLONE_BIN,
		[
			"mount",
			"gdrive:",
			MOUNT_DIR,
			"--config",
			RCLONE_CONF,
			"--vfs-cache-mode",
			"writes",
			"--allow-non-empty",
			"--daemon",
		],
		{ stdio: "ignore", detached: true },
	);
	child.unref();
	console.log(
		`[gdrive-watcher] Mounted gdrive: at ${MOUNT_DIR} (writable=${hasFullDrive})`,
	);
}

async function main() {
	const initial = syncTokenFromPostizContainer();
	if (initial.token) {
		await writeRcloneConfigAndMount(initial.token);
	}

	// Poll every 5 seconds for up to 12 hours in case user clicks OAuth upgrade link
	setInterval(async () => {
		const check = syncTokenFromPostizContainer();
		if (check.updated && check.token) {
			await writeRcloneConfigAndMount(check.token);
			// If local course videos already exist in /home/alex/Videos/CodingCat-Courses, copy them into /home/alex/GoogleDrive/CodingCat-Courses
			const localCoursesDir = "/home/alex/Videos/CodingCat-Courses";
			if (fs.existsSync(localCoursesDir)) {
				try {
					execFileSync(
						RCLONE_BIN,
						[
							"copy",
							localCoursesDir,
							"gdrive:CodingCat-Courses",
							"--config",
							RCLONE_CONF,
						],
						{ stdio: "ignore" },
					);
					console.log("[gdrive-watcher] Synced /home/alex/Videos/CodingCat-Courses -> gdrive:CodingCat-Courses");
				} catch {}
			}
		}
	}, 5000);
}

main().catch((err) => console.error(err));
