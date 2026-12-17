#!/usr/bin/env node
/**
 * sync-youtube-course-playlists.mjs
 *
 * Automatically creates (or updates) all 13 Course Playlists on @codingcatdev
 * via the YouTube Data API v3 (`playlists.insert` + `playlistItems.insert`),
 * puts each Course's Main Intro (`00-main-course-intro`) at Position 0 (when uploaded)
 * followed by Lessons 01..05 in exact sequential order, and saves `playlistId` /
 * `playlistUrl` into `courses-master-manifest.json`!
 *
 * Then in YouTube Studio (`Content -> Playlists / Courses`), Alex can toggle any
 * playlist into an official YouTube Course with 1 click without manually creating
 * or ordering 13 playlists and 53 videos!
 */

import fs from 'node:fs';
import path from 'node:path';

const VIDEO_ROOT_DIR = '/home/alex/Videos/CodingCat-Courses';
const GDRIVE_ROOT_DIR = '/home/alex/GoogleDrive/CodingCat-Courses';
const MASTER_MANIFEST_PATH = path.join(VIDEO_ROOT_DIR, 'courses-master-manifest.json');
const GDRIVE_MANIFEST_PATH = path.join(GDRIVE_ROOT_DIR, 'courses-master-manifest.json');
const YT_ENV_PATH = '/home/alex/codingcat-social-agent/.env';

function parseEnvFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const env = {};
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

function sanitizeYouTubeText(str) {
  return String(str || '')
    .replace(/<\s*5ms/gi, 'Sub-5ms')
    .replace(/<([a-zA-Z0-9-]+)>/g, '`$1`')
    .replace(/</g, '‹')
    .replace(/>/g, '›');
}

async function getValidYouTubeAccessToken() {
  const env = parseEnvFile(YT_ENV_PATH);
  const params = new URLSearchParams({
    client_id: env.YOUTUBE_CLIENT_ID,
    client_secret: env.YOUTUBE_CLIENT_SECRET,
    refresh_token: env.YOUTUBE_OAUTH_REFRESH_TOKEN,
    grant_type: 'refresh_token',
  });

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  if (!res.ok) {
    throw new Error(`Failed to refresh YouTube token: ${res.status} ${await res.text()}`);
  }
  const refreshed = await res.json();
  return refreshed.access_token;
}

async function fetchExistingChannelPlaylists(accessToken) {
  const url = 'https://www.googleapis.com/youtube/v3/playlists?part=snippet,status&mine=true&maxResults=50';
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.items || [];
}

async function createPlaylist(accessToken, { title, description, privacyStatus = 'unlisted' }) {
  const res = await fetch('https://www.googleapis.com/youtube/v3/playlists?part=snippet,status', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      snippet: {
        title: sanitizeYouTubeText(title).slice(0, 140),
        description: sanitizeYouTubeText(description).slice(0, 4900),
        defaultLanguage: 'en',
      },
      status: {
        privacyStatus,
      },
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`playlists.insert failed (${res.status}): ${errText}`);
  }
  return res.json();
}

async function fetchPlaylistItems(accessToken, playlistId) {
  const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(playlistId)}&maxResults=50`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.items || [])
    .map((it) => ({
      playlistItemId: it.id,
      videoId: it.contentDetails?.videoId,
      position: it.snippet?.position ?? 0,
      title: it.snippet?.title,
    }))
    .filter((it) => Boolean(it.videoId))
    .sort((a, b) => a.position - b.position);
}

async function updatePlaylistItemPosition(accessToken, playlistItemId, playlistId, videoId, position) {
  const body = {
    id: playlistItemId,
    snippet: {
      playlistId,
      resourceId: {
        kind: 'youtube#video',
        videoId,
      },
      position,
    },
  };
  for (let attempt = 1; attempt <= 4; attempt++) {
    await new Promise((r) => setTimeout(r, 600));
    const res = await fetch('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    if (res.ok) return res.json();
    const errText = await res.text();
    if ((res.status === 409 || res.status === 500 || res.status === 503) && attempt < 4) {
      await new Promise((r) => setTimeout(r, 1500 * attempt));
      continue;
    }
    throw new Error(`playlistItems.update failed (${res.status}): ${errText}`);
  }
}

async function addVideoToPlaylist(accessToken, playlistId, videoId, position) {
  const body = {
    snippet: {
      playlistId,
      resourceId: {
        kind: 'youtube#video',
        videoId,
      },
      ...(typeof position === 'number' ? { position } : {}),
    },
  };
  for (let attempt = 1; attempt <= 4; attempt++) {
    await new Promise((r) => setTimeout(r, 600));
    const res = await fetch('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    if (res.ok) return res.json();
    const errText = await res.text();
    if ((res.status === 409 || res.status === 500 || res.status === 503) && attempt < 4) {
      await new Promise((r) => setTimeout(r, 1500 * attempt));
      continue;
    }
    throw new Error(`playlistItems.insert failed (${res.status}): ${errText}`);
  }
}

function extractVideoId(urlOrId) {
  if (!urlOrId) return null;
  const m = String(urlOrId).match(/(?:youtu\.be\/|v=)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : urlOrId;
}

async function main() {
  const rawManifest = JSON.parse(fs.readFileSync(MASTER_MANIFEST_PATH, 'utf8'));
  const courses = Array.isArray(rawManifest) ? rawManifest : rawManifest.courses;
  const accessToken = await getValidYouTubeAccessToken();

  const existingPlaylists = await fetchExistingChannelPlaylists(accessToken);
  console.log(`Found ${existingPlaylists.length} existing playlists on @codingcatdev.`);

  for (const course of courses) {
    const cleanTitle = sanitizeYouTubeText(course.title);
    let playlistId = course.playlistId;

    if (!playlistId) {
      const found = existingPlaylists.find(
        (p) => (p.snippet?.title || '').toLowerCase() === cleanTitle.toLowerCase()
      );
      if (found) {
        playlistId = found.id;
      }
    }

    if (!playlistId) {
      const description = [
        `Interactive Course, Dark-Mode Architecture Diagrams & TypeScript Code on CodingCat.dev:`,
        `https://codingcat.dev/course/${course.slug}`,
        '',
        `Lessons in this Course:`,
        ...(course.lessons || []).map(
          (l, idx) => `${idx + 1}. ${l.title}: https://codingcat.dev/course/${course.slug}/lesson/${l.slug}`
        ),
      ].join('\n');

      const created = await createPlaylist(accessToken, {
        title: cleanTitle,
        description,
        privacyStatus: 'unlisted',
      });
      playlistId = created.id;
      console.log(`✔ Created Course Playlist: "${cleanTitle}" -> https://www.youtube.com/playlist?list=${playlistId}`);
    } else {
      console.log(`• Using existing Course Playlist: "${cleanTitle}" (${playlistId})`);
    }

    course.playlistId = playlistId;
    course.playlistUrl = `https://www.youtube.com/playlist?list=${playlistId}`;

    const existingItems = await fetchPlaylistItems(accessToken, playlistId);
    const itemByVideoId = new Map(existingItems.map((it) => [it.videoId, it]));

    // Build canonical ordered list: [Main Course Intro (00), Lesson 01, Lesson 02, ... Lesson N]
    const desiredSequence = [];
    const introVidId = extractVideoId(course.youtubeId || course.youtubeUrl);
    if (introVidId) {
      desiredSequence.push({ videoId: introVidId, label: `00 Main Course Intro` });
    }
    for (let i = 0; i < course.lessons.length; i++) {
      const lesson = course.lessons[i];
      const vidId = extractVideoId(lesson.youtubeId || lesson.youtubeUrl);
      if (!vidId) continue;
      desiredSequence.push({ videoId: vidId, label: `Lesson ${i + 1}: ${lesson.title}` });
    }

    // Insert or reorder every video into its exact canonical index (0..N)
    for (let targetPos = 0; targetPos < desiredSequence.length; targetPos++) {
      const { videoId, label } = desiredSequence[targetPos];
      const existing = itemByVideoId.get(videoId);
      if (!existing) {
        const inserted = await addVideoToPlaylist(accessToken, playlistId, videoId, targetPos);
        console.log(`  + Inserted at [${targetPos}] (${videoId}): ${label}`);
        itemByVideoId.set(videoId, {
          playlistItemId: inserted.id,
          videoId,
          position: targetPos,
        });
      } else if (existing.position !== targetPos) {
        await updatePlaylistItemPosition(accessToken, existing.playlistItemId, playlistId, videoId, targetPos);
        console.log(`  ↻ Reordered [${existing.position} -> ${targetPos}] (${videoId}): ${label}`);
        existing.position = targetPos;
      }
    }

    fs.writeFileSync(MASTER_MANIFEST_PATH, JSON.stringify(rawManifest, null, 2));
    if (fs.existsSync(GDRIVE_ROOT_DIR)) {
      fs.writeFileSync(GDRIVE_MANIFEST_PATH, JSON.stringify(rawManifest, null, 2));
    }
  }

  console.log('\n🎉 All 13 Course Playlists created and populated in sequential lesson order!');
}

main().catch((err) => {
  console.error('Error in sync-youtube-course-playlists:', err.message);
  process.exit(1);
});
