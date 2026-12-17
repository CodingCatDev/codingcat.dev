#!/usr/bin/env node
/**
 * sync-manual-youtube-uploads.mjs
 *
 * Zero-Upload-Quota YouTube + Sanity Sync Engine!
 *
 * Matches manually uploaded .mp4 files on @codingcatdev, sets their full SEO
 * Title, Description (with Chapters), Tags, Category (28), custom 16:9 Excalidraw
 * Thumbnail, and patches the YouTube URL directly into Sanity (production & dev)
 * as well as local/Google Drive manifests.
 */

import fs from 'node:fs';
import path from 'node:path';

const VIDEO_ROOT_DIR = '/home/alex/Videos/CodingCat-Courses';
const GDRIVE_ROOT_DIR = '/home/alex/GoogleDrive/CodingCat-Courses';
const MASTER_MANIFEST_PATH = path.join(VIDEO_ROOT_DIR, 'courses-master-manifest.json');
const GDRIVE_MANIFEST_PATH = path.join(GDRIVE_ROOT_DIR, 'courses-master-manifest.json');
const YT_ENV_PATH = '/home/alex/codingcat-social-agent/.env';
const SANITY_CLI_CONFIG = '/home/alex/.config/sanity/config.json';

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

function getSanityToken() {
  const cfg = JSON.parse(fs.readFileSync(SANITY_CLI_CONFIG, 'utf8'));
  return cfg.authToken;
}

async function patchSanityLessonBySlug(lessonSlug, youtubeUrl) {
  const sanityToken = getSanityToken();
  for (const dataset of ['production', 'dev']) {
    const res = await fetch(
      `https://hfh83o0w.api.sanity.io/v2025-02-19/data/mutate/${dataset}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${sanityToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mutations: [
            {
              patch: {
                query: `*[_type == "lesson" && slug.current == $slug]`,
                params: { slug: lessonSlug },
                set: { youtube: youtubeUrl },
              },
            },
          ],
        }),
      }
    );
    if (!res.ok) {
      console.warn(`  [Sanity ${dataset}] Warning patching ${lessonSlug}: ${res.status}`);
    }
  }
}

async function patchSanityCourseBySlug(courseSlug, youtubeUrl) {
  const sanityToken = getSanityToken();
  for (const dataset of ['production', 'dev']) {
    const res = await fetch(
      `https://hfh83o0w.api.sanity.io/v2025-02-19/data/mutate/${dataset}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${sanityToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mutations: [
            {
              patch: {
                query: `*[_type == "course" && slug.current == $slug]`,
                params: { slug: courseSlug },
                set: { youtube: youtubeUrl },
              },
            },
          ],
        }),
      }
    );
    if (!res.ok) {
      console.warn(`  [Sanity ${dataset}] Warning patching course ${courseSlug}: ${res.status}`);
    }
  }
}

function normalizeForMatch(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\.mp4$/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function sanitizeYouTubeText(str) {
  return String(str || '')
    .replace(/<\s*5ms/gi, 'Sub-5ms')
    .replace(/<([a-zA-Z0-9-]+)>/g, '`$1`')
    .replace(/</g, '‹')
    .replace(/>/g, '›');
}

function formatCleanYouTubeTitle(lessonTitle, courseTitle, rawMetaTitle) {
  const cleanLesson = sanitizeYouTubeText(lessonTitle);
  const cleanCourse = sanitizeYouTubeText(courseTitle);
  const cleanMeta = sanitizeYouTubeText(rawMetaTitle);
  const candidate = cleanMeta || `${cleanLesson} | ${cleanCourse}`;
  if (candidate.length <= 100) return candidate;
  const pipeCandidate = `${cleanLesson} | CodingCat.dev`;
  if (pipeCandidate.length <= 100) return pipeCandidate;
  return cleanLesson.slice(0, 100);
}

async function fetchRecentChannelUploads(accessToken, maxPages = 3) {
  const chRes = await fetch(
    'https://www.googleapis.com/youtube/v3/channels?part=contentDetails&mine=true',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!chRes.ok) {
    throw new Error(`channels.list failed: ${chRes.status} ${await chRes.text()}`);
  }
  const chData = await chRes.json();
  const uploadsPlaylistId =
    chData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) {
    throw new Error('Could not find uploads playlist ID for channel.');
  }

  const uploads = [];
  let pageToken = '';
  for (let page = 0; page < maxPages; page++) {
    const url = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
    url.searchParams.set('part', 'snippet,contentDetails,status');
    url.searchParams.set('playlistId', uploadsPlaylistId);
    url.searchParams.set('maxResults', '50');
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const plRes = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!plRes.ok) {
      throw new Error(`playlistItems.list failed: ${plRes.status} ${await plRes.text()}`);
    }
    const plData = await plRes.json();
    for (const item of plData.items || []) {
      uploads.push({
        videoId: item.contentDetails?.videoId,
        title: item.snippet?.title || '',
        description: item.snippet?.description || '',
        privacyStatus: item.status?.privacyStatus || 'unlisted',
        publishedAt: item.snippet?.publishedAt,
      });
    }
    pageToken = plData.nextPageToken || '';
    if (!pageToken) break;
  }
  return uploads;
}

async function updateYouTubeVideoMetadata(accessToken, videoId, { title, description, tags, privacyStatus = 'unlisted' }) {
  const res = await fetch(
    'https://www.googleapis.com/youtube/v3/videos?part=snippet,status',
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: videoId,
        snippet: {
          title: sanitizeYouTubeText(title).slice(0, 100),
          description: sanitizeYouTubeText(description).slice(0, 4900),
          tags,
          categoryId: '28',
          defaultLanguage: 'en',
          defaultAudioLanguage: 'en',
        },
        status: {
          privacyStatus,
          selfDeclaredMadeForKids: false,
        },
      }),
    }
  );
  if (!res.ok) {
    throw new Error(`videos.update failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

async function setYouTubeThumbnail(accessToken, videoId, thumbnailPath) {
  const imgBytes = fs.readFileSync(thumbnailPath);
  const res = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'image/jpeg',
        'Content-Length': String(imgBytes.length),
      },
      body: imgBytes,
    }
  );
  if (!res.ok) {
    throw new Error(`thumbnails.set failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');

  const rawManifest = JSON.parse(fs.readFileSync(MASTER_MANIFEST_PATH, 'utf8'));
  const courses = Array.isArray(rawManifest) ? rawManifest : rawManifest.courses;
  const accessToken = await getValidYouTubeAccessToken();

  console.log('Scanning recent uploads on @codingcatdev (costs 1-3 quota units)...');
  const recentUploads = await fetchRecentChannelUploads(accessToken, 3);
  console.log(`Found ${recentUploads.length} recent videos in channel uploads playlist.`);

  let matchedCount = 0;
  let updatedCount = 0;
  const unmatched = [];

  for (const course of courses) {
    // 0. Check if the Course Main Intro video (`<course.slug>-00-main-course-intro`) was uploaded
    if (!course.youtubeUrl) {
      const normIntroSlug = normalizeForMatch(`${course.slug}-00-main-course-intro`);
      const introMatch = recentUploads.find((u) => {
        const normUploadTitle = normalizeForMatch(u.title);
        return (
          normUploadTitle === normIntroSlug ||
          normUploadTitle.startsWith(normIntroSlug.slice(0, 50))
        );
      });
      if (introMatch) {
        matchedCount++;
        const videoId = introMatch.videoId;
        const youtubeUrl = `https://youtu.be/${videoId}`;
        const fullTitle = sanitizeYouTubeText(`${course.title} (Full Course Overview)`).slice(0, 100);
        const firstLesson = course.lessons?.[0];
        const description = [
          `Start the full ${course.title} course on CodingCat.dev:`,
          `https://codingcat.dev/course/${course.slug}`,
          '',
          `Lessons in this Course:`,
          ...(course.lessons || []).map(
            (l, idx) => `${idx + 1}. ${l.title}: https://codingcat.dev/course/${course.slug}/lesson/${l.slug}`
          ),
          '',
          `Subscribe to help CodingCat.dev reach 100K: https://www.youtube.com/@codingcatdev?sub_confirmation=1`,
        ].join('\n');
        const tags = firstLesson?.meta?.tags || ['CodingCatDev', 'Alex Patterson', 'TypeScript', 'Web Development'];

        console.log(`\nMatched COURSE INTRO [${course.slug}] to YouTube ID: ${videoId} ("${introMatch.title}")`);
        if (!dryRun) {
          await updateYouTubeVideoMetadata(accessToken, videoId, {
            title: fullTitle,
            description,
            tags,
            privacyStatus: 'unlisted',
          });
          console.log(`  ✔ Updated Course Intro YouTube Title & Description (50 units)`);
          const thumbPath = firstLesson?.localThumb || firstLesson?.thumbnailPath;
          if (thumbPath && fs.existsSync(thumbPath)) {
            await setYouTubeThumbnail(accessToken, videoId, thumbPath);
            console.log(`  ✔ Set Custom 16:9 Course Thumbnail (50 units)`);
          }
          await patchSanityCourseBySlug(course.slug, youtubeUrl);
          console.log(`  ✔ Patched Sanity Course (production & dev) -> ${youtubeUrl}`);
          course.youtubeId = videoId;
          course.youtubeUrl = youtubeUrl;
          fs.writeFileSync(MASTER_MANIFEST_PATH, JSON.stringify(rawManifest, null, 2));
          if (fs.existsSync(GDRIVE_ROOT_DIR)) {
            fs.writeFileSync(GDRIVE_MANIFEST_PATH, JSON.stringify(rawManifest, null, 2));
          }
          updatedCount++;
        }
      }
    }

    for (let i = 0; i < course.lessons.length; i++) {
      const lesson = course.lessons[i];
      if (lesson.youtubeUrl) continue; // Already synced!

      const prefix = String(i + 1).padStart(2, '0');
      const normFileSlug = normalizeForMatch(`${prefix}-${lesson.slug}`);
      const normCourseSlug = normalizeForMatch(`${course.slug}-${prefix}-${lesson.slug}`);
      const normSlugOnly = normalizeForMatch(lesson.slug);
      const normMetaTitle = normalizeForMatch(lesson.meta?.title || `${lesson.title} (${course.title})`);
      const normLessonTitle = normalizeForMatch(lesson.title);

      const match = recentUploads.find((u) => {
        const normUploadTitle = normalizeForMatch(u.title);
        return (
          normUploadTitle === normSlugOnly ||
          normUploadTitle === normFileSlug ||
          normUploadTitle === normCourseSlug ||
          normUploadTitle === normMetaTitle ||
          normUploadTitle === normLessonTitle ||
          (normUploadTitle.includes(normSlugOnly) && normSlugOnly.length > 10) ||
          (normCourseSlug.length > 50 && normUploadTitle.startsWith(normCourseSlug.slice(0, 60)))
        );
      });

      if (!match) {
        unmatched.push(`${course.slug} -> ${prefix}-${lesson.slug}`);
        continue;
      }
      matchedCount++;

      const videoId = match.videoId;
      const youtubeUrl = `https://youtu.be/${videoId}`;
      const fullTitle = formatCleanYouTubeTitle(lesson.title, course.title, lesson.meta?.title);
      const description = lesson.meta?.description || lesson.description || '';
      const tags = lesson.meta?.tags || ['CodingCatDev', 'Alex Patterson', 'TypeScript', 'Web Development'];

      console.log(`\nMatched [${course.slug} -> ${lesson.slug}] to YouTube ID: ${videoId} ("${match.title}")`);

      if (dryRun) {
        console.log(`  [DRY RUN] Would update title -> "${fullTitle}", upload thumbnail, and patch Sanity.`);
        continue;
      }

      // 1. Update Title, Description, Tags, Category (50 units)
      await updateYouTubeVideoMetadata(accessToken, videoId, {
        title: fullTitle,
        description,
        tags,
        privacyStatus: 'unlisted',
      });
      console.log(`  ✔ Updated YouTube Title, Description & Chapters (50 units)`);

      // 2. Upload Excalidraw 3-Zone Thumbnail (50 units)
      const thumbPath = lesson.localThumb || lesson.thumbnailPath;
      if (thumbPath && fs.existsSync(thumbPath)) {
        await setYouTubeThumbnail(accessToken, videoId, thumbPath);
        console.log(`  ✔ Set Custom 16:9 Excalidraw Thumbnail (50 units)`);
      }

      // 3. Patch Sanity (production & dev) with the YouTube URL (0 YouTube units)
      await patchSanityLessonBySlug(lesson.slug, youtubeUrl);
      console.log(`  ✔ Patched Sanity (production & dev) -> ${youtubeUrl}`);

      // 4. Save back to master manifest (and Google Drive copy)
      lesson.youtubeId = videoId;
      lesson.youtubeUrl = youtubeUrl;
      fs.writeFileSync(MASTER_MANIFEST_PATH, JSON.stringify(rawManifest, null, 2));
      if (fs.existsSync(GDRIVE_ROOT_DIR)) {
        fs.writeFileSync(GDRIVE_MANIFEST_PATH, JSON.stringify(rawManifest, null, 2));
      }
      updatedCount++;
    }
  }

  console.log(`\nDone! Matched: ${matchedCount}, Configured & Synced: ${updatedCount}`);
  if (unmatched.length > 0) {
    console.log(`Unmatched (${unmatched.length}):`, unmatched);
  }
}

main().catch((err) => {
  console.error('Fatal error in sync-manual-youtube-uploads:', err);
  process.exit(1);
});
