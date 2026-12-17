#!/usr/bin/env node
/**
 * watch-opus-project.mjs
 *
 * Polls OpusClip 4.0 project `P3110223IqH6` ("2-courseintros.mp4") until stage === "COMPLETE",
 * downloads all exported HD .mp4 clips, matches each clip's spoken transcript to its
 * corresponding CodingCat.dev Course (out of the 13 courses), copies the polished Course Intro
 * into Google Drive, and automatically composites the Hybrid 9:16 Vertical Split-Screen Short
 * (Top 45% @alex.patterson on camera + Bottom 55% Animated Dark-Mode Architecture Diagrams)!
 */

import fs from 'node:fs';
import path from 'node:path';
import { renderHybridCourseShort9x16 } from './opusclip-4-pipeline.mjs';

const PROJECT_ID = process.argv[2] || 'P3110223IqH6';
const YT_ENV_PATH = '/home/alex/codingcat-social-agent/.env';
const LOCAL_ROOT = '/home/alex/Videos/CodingCat-Courses';
const GDRIVE_ROOT = '/home/alex/GoogleDrive/CodingCat-Courses';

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

const env = parseEnvFile(YT_ENV_PATH);
const OPUSCLIP_API_KEY = env.OPUSCLIP_API_KEY;
const OPUSCLIP_ORG_ID = env.OPUSCLIP_ORG_ID || 'org_zfBw3AAC6834';

const COURSE_KEYWORDS = [
  {
    slug: 'mcp-in-production',
    keywords: ['mcp in production', 'model context protocol', 'stdio', 'streamable http', 'webmcp', 'rfc 9727'],
  },
  {
    slug: 'zero-cold-start-edge-stack',
    keywords: ['zero cold start', 'v8 isolates', 'server islands', 'wrangler', 'better auth'],
  },
  {
    slug: 'sanity-content-operating-system',
    keywords: ['sanity content operating system', 'content lake', 'stegaclean', 'media library', 'sanity app sdk', 'blueprints'],
  },
  {
    slug: 'full-stack-ai-agents-typescript',
    keywords: ['full stack ai agents', 'python backend silo', 'gemini nano', 'token budgets', 'autonomous loops'],
  },
  {
    slug: 'cloudflare-agents-durable-workflows-typescript',
    keywords: ['cloudflare agents', 'durable objects', 'durable workflows', 'websocket hibernation', 'actor state'],
  },
  {
    slug: 'odin-web-development-foundations',
    keywords: ['web development foundations', 'part 1', 'course 1', 'critical rendering path', 'flexbox', 'box sizing'],
  },
  {
    slug: 'odin-git-and-github-workflows',
    keywords: ['git internals', 'course 2', 'git rebase', 'blobs', 'directed acyclic graph', 'pull requests'],
  },
  {
    slug: 'odin-intermediate-html-and-css-grid',
    keywords: ['course 3', 'intermediate html', 'css grid', 'subgrid', 'formdata', 'user invalid'],
  },
  {
    slug: 'odin-javascript-deep-dive',
    keywords: ['course 4', 'javascript deep dive', 'v8 event loop', 'microtask', 'lexical closures', 'vitest'],
  },
  {
    slug: 'odin-advanced-html-css-and-a11y',
    keywords: ['course 5', 'view transitions', 'wcag', 'accessibility', 'focus visible', 'compositor'],
  },
  {
    slug: 'odin-modern-react-and-typescript',
    keywords: ['course 6', 'modern react', 'useeffect', 'derived state', 'discriminated unions', 'astro islands'],
  },
  {
    slug: 'odin-databases-and-sql',
    keywords: ['course 7', 'databases', 'b tree', 'composite index', 'drizzle orm', 'inner and left join'],
  },
  {
    slug: 'odin-nodejs-backend-and-getting-hired',
    keywords: ['course 8', 'final course', 'finale', 'getting hired', 'hono rpc', 'express boilerplate', 'system design interviews'],
  },
];

function matchClipToCourse(clip) {
  const hay = `${clip.title || ''} ${clip.text || ''} ${clip.description || ''}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ');

  let bestSlug = null;
  let bestScore = 0;

  for (const c of COURSE_KEYWORDS) {
    let score = 0;
    for (const kw of c.keywords) {
      const normKw = kw.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (hay.includes(normKw)) {
        score += normKw.split(' ').length * 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestSlug = c.slug;
    }
  }
  return bestScore >= 2 ? bestSlug : null;
}

async function downloadFile(url, destPath) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to download ${url}: ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

async function pollUntilComplete() {
  const headers = {
    Authorization: `Bearer ${OPUSCLIP_API_KEY}`,
    'x-opus-org-id': OPUSCLIP_ORG_ID,
    'Content-Type': 'application/json',
  };

  console.log(`[OpusWatcher] Watching OpusClip Project ${PROJECT_ID}...`);

  while (true) {
    const cpRes = await fetch('https://api.opus.pro/api/clip-projects', { headers });
    if (cpRes.ok) {
      const cpData = await cpRes.json();
      const proj = (cpData.list || []).find((p) => p.projectId === PROJECT_ID);
      const stage = proj?.stage || 'UNKNOWN';
      console.log(`[OpusWatcher] ${new Date().toISOString()} -> Project ${PROJECT_ID} stage: ${stage}`);

      if (stage === 'COMPLETE') {
        const clipsRes = await fetch(
          `https://api.opus.pro/api/exportable-clips?q=findByProjectId&projectId=${encodeURIComponent(PROJECT_ID)}`,
          { headers }
        );
        if (clipsRes.ok) {
          const clipsData = await clipsRes.json();
          const clips = clipsData.data || [];
          if (clips.length > 0) {
            console.log(`[OpusWatcher] Project ${PROJECT_ID} COMPLETE with ${clips.length} exportable clips!`);
            return clips;
          }
        }
      }
    }
    await new Promise((r) => setTimeout(r, 30_000));
  }
}

async function main() {
  const clips = await pollUntilComplete();

  const localOutDir = path.join(LOCAL_ROOT, `_OPUS_INTROS_${PROJECT_ID}`);
  const localShortsDir = path.join(localOutDir, 'shorts-9x16');
  const gdriveOutDir = path.join(GDRIVE_ROOT, `_OPUS_INTROS_${PROJECT_ID}`);
  const gdriveShortsDir = path.join(gdriveOutDir, 'shorts-9x16');
  const localDropDir = path.join(LOCAL_ROOT, '_RECORDED_MAIN_INTROS_DROPBOX');
  const gdriveDropDir = path.join(GDRIVE_ROOT, '_RECORDED_MAIN_INTROS_DROPBOX');

  for (const d of [localOutDir, localShortsDir, gdriveOutDir, gdriveShortsDir, localDropDir, gdriveDropDir]) {
    fs.mkdirSync(d, { recursive: true });
  }

  const summary = [];

  for (let i = 0; i < clips.length; i++) {
    const clip = clips[i];
    const mp4Url = clip.uriForExport || clip.uriForPreview;
    if (!mp4Url) continue;

    const idxStr = String(i + 1).padStart(2, '0');
    const matchedCourseSlug = matchClipToCourse(clip);
    const safeTitle = String(clip.title || `clip-${idxStr}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);

    const fileBase = matchedCourseSlug
      ? `${idxStr}-${matchedCourseSlug}--${safeTitle}`
      : `${idxStr}-unmatched--${safeTitle}`;

    const localClipMp4 = path.join(localOutDir, `${fileBase}.mp4`);
    const gdriveClipMp4 = path.join(gdriveOutDir, `${fileBase}.mp4`);

    console.log(`\nDownloading Clip #${idxStr}: "${clip.title}" (Matched Course: ${matchedCourseSlug || 'general'})...`);
    await downloadFile(mp4Url, localClipMp4);
    fs.copyFileSync(localClipMp4, gdriveClipMp4);

    // Save transcript & metadata JSON alongside the MP4
    const metaJson = {
      clipId: clip.id,
      curationId: clip.curationId,
      title: clip.title,
      score: clip.score,
      durationMs: clip.durationMs,
      matchedCourseSlug,
      transcript: clip.text,
      description: clip.description,
      hashtags: clip.hashtags,
    };
    fs.writeFileSync(path.join(localOutDir, `${fileBase}.json`), JSON.stringify(metaJson, null, 2));
    fs.writeFileSync(path.join(gdriveOutDir, `${fileBase}.json`), JSON.stringify(metaJson, null, 2));

    let hybridShortPath = null;
    if (matchedCourseSlug) {
      // Copy into the specific Course folder + _RECORDED_MAIN_INTROS_DROPBOX
      const courseLocalIntro = path.join(LOCAL_ROOT, matchedCourseSlug, '00-main-course-intro.mp4');
      const courseGdriveIntro = path.join(GDRIVE_ROOT, matchedCourseSlug, '00-main-course-intro.mp4');
      if (fs.existsSync(path.dirname(courseLocalIntro))) {
        fs.copyFileSync(localClipMp4, courseLocalIntro);
      }
      if (fs.existsSync(path.dirname(courseGdriveIntro))) {
        fs.copyFileSync(localClipMp4, courseGdriveIntro);
      }
      fs.copyFileSync(localClipMp4, path.join(localDropDir, `${matchedCourseSlug}-00-main-course-intro.mp4`));
      fs.copyFileSync(localClipMp4, path.join(gdriveDropDir, `${matchedCourseSlug}-00-main-course-intro.mp4`));

      // Render Hybrid 9:16 Vertical Split-Screen Short (Top 45% Presenter + Bottom 55% Excalidraw Diagram)
      try {
        const durSec = Math.min(60, Math.max(15, Math.round((clip.durationMs || 45000) / 1000)));
        const outShortLocal = path.join(localShortsDir, `${matchedCourseSlug}-hybrid-short-9x16.mp4`);
        const outShortGdrive = path.join(gdriveShortsDir, `${matchedCourseSlug}-hybrid-short-9x16.mp4`);
        renderHybridCourseShort9x16({
          presenterMp4Path: localClipMp4,
          courseSlug: matchedCourseSlug,
          outputShortMp4Path: outShortLocal,
          startTimeSec: 0,
          durationSec: durSec,
        });
        fs.copyFileSync(outShortLocal, outShortGdrive);
        hybridShortPath = outShortGdrive;
        console.log(`  ✔ Rendered Hybrid 9:16 Split-Screen Short -> ${outShortGdrive}`);
      } catch (err) {
        console.warn(`  [Warning] Hybrid Short render skipped for ${matchedCourseSlug}: ${err.message}`);
      }
    }

    summary.push({
      clipIndex: idxStr,
      title: clip.title,
      score: clip.score,
      durationSec: Math.round((clip.durationMs || 0) / 1000),
      matchedCourseSlug,
      gdriveClipMp4,
      hybridShortPath,
    });
  }

  fs.writeFileSync(path.join(localOutDir, 'SUMMARY.json'), JSON.stringify(summary, null, 2));
  fs.writeFileSync(path.join(gdriveOutDir, 'SUMMARY.json'), JSON.stringify(summary, null, 2));
  console.log(`\n🎉 Completed processing all ${clips.length} clips from OpusClip Project ${PROJECT_ID}!`);
}

main().catch((err) => {
  console.error('[OpusWatcher] Fatal error:', err);
  process.exit(1);
});
