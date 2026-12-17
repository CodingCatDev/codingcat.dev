#!/usr/bin/env node
/**
 * opusclip-4-pipeline.mjs
 *
 * CodingCat.dev x OpusClip 4.0 Hybrid Pipeline:
 * 1. Brand Template & Recipe Manager (`CodingCat Podcast` + `CodingCat Course & Tech Explainer`)
 * 2. Hybrid 9:16 Vertical Split-Screen Shorts Compositor (Top 45%: @alex.patterson on-camera
 *    from OpusClip 4.0 Auto-Edit; Bottom 55%: Animated Dark-Mode Architecture Diagrams & Code)
 * 3. Zero-Upload-Quota YouTube Post-Processor:
 *    Let OpusClip 4.0's built-in Social Scheduler (or Google Drive drag-and-drop) upload the
 *    video binaries to YouTube using 0 units of our Google Cloud quota, then use low-cost
 *    Data API v3 calls (50 units for `videos.update` + 50 units for `thumbnails.set`) to attach
 *    custom 3-Zone Dark-Mode Diagram Thumbnails, SEO descriptions/chapters, Sanity links, and
 *    Postiz X/LinkedIn/Bluesky cross-posts!
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const YT_ENV_PATH = '/home/alex/codingcat-social-agent/.env';
const VIDEO_ROOT_DIR = '/home/alex/Videos/CodingCat-Courses';
const GDRIVE_ROOT_DIR = '/home/alex/GoogleDrive/CodingCat-Courses';
const BRAND_KIT_DIR = path.join(GDRIVE_ROOT_DIR, '_OPUSCLIP_4_0_BRAND_KIT');
const LOCAL_BRAND_KIT_DIR = path.join(VIDEO_ROOT_DIR, '_OPUSCLIP_4_0_BRAND_KIT');

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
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
const OPUSCLIP_API_KEY = process.env.OPUSCLIP_API_KEY || env.OPUSCLIP_API_KEY || '';
const OPUSCLIP_ORG_ID = process.env.OPUSCLIP_ORG_ID || env.OPUSCLIP_ORG_ID || 'org_zfBw3AAC6834';

/**
 * Canonical CodingCat.dev OpusClip 4.0 Brand Templates & Recipes Specification
 */
export const CODINGCAT_OPUS_BRAND_TEMPLATES = {
  podcast: {
    templateId: 'cmgwumovf003u3ay3xfcla8aw',
    name: 'CodingCat Podcast',
    aspectRatios: ['16:9', '9:16'],
    recipeOutputs: [
      {
        type: 'full-episode-auto-edit',
        aspectRatio: '16:9',
        enhanceSpeech: true,
        removeFillerWords: true,
        removeSilencesSecs: 0.8,
        aiSpeakerSwitch: true,
      },
      {
        type: 'mid-form-highlights',
        count: 2,
        durationRangeSecs: [180, 300], // 3 to 5 minutes
        aspectRatio: '16:9',
        customExcalidrawThumbnail: true,
      },
      {
        type: 'viral-shorts',
        count: 5,
        durationRangeSecs: [60, 90], // 60 to 90 seconds
        aspectRatio: '9:16',
        layout: 'two-speaker-split-or-active-crop',
        viralHookFirst3Secs: true,
        motionGraphics: true,
      },
    ],
    typography: {
      hookDisplayFont: 'Nunito ExtraBold (900)',
      captionFont: 'Nunito Bold (800)',
      codeBadgeFont: 'JetBrains Mono Bold (700)',
      fontSizePx: 68,
      strokeColor: '#0B1326',
      strokeWidthPx: 6,
    },
    colors: {
      primaryText: '#FAF9FC',
      activeWordHighlight: '#C5E86C', // Electric Lime
      secondaryKeywordHighlight: '#C084FC', // Royal Purple Light
      negativeOrGotchaHighlight: '#FCA5A5', // Coral Red
      pillBackground: '#7C3AED', // Royal Purple
      canvasBackground: '#0B1326', // Obsidian Dark
    },
    overlayAssets: {
      watermark16x9: 'aj-podcast-overlay-16x9.png',
      watermark9x16: 'aj-podcast-overlay-9x16.png',
    },
  },
  courseExplainer: {
    templateId: 'clwzst0nz0751xmcowhm0goic',
    name: 'CodingCat Course & Tech Explainer',
    aspectRatios: ['16:9', '9:16'],
    recipeOutputs: [
      {
        type: 'course-intro-auto-edit',
        aspectRatio: '16:9',
        enhanceSpeech: true,
        removeFillerWords: true,
        removeSilencesSecs: 0.5,
        viralHookFirst3Secs: true,
        motionGraphics: true,
        injectExcalidrawDiagrams: true,
      },
      {
        type: 'hybrid-split-screen-shorts',
        count: 3,
        durationRangeSecs: [35, 65],
        aspectRatio: '9:16',
        layout: 'top-45-presenter-bottom-55-excalidraw-diagram',
        viralHookFirst3Secs: true,
      },
    ],
    typography: {
      hookDisplayFont: 'Nunito ExtraBold (900)',
      captionFont: 'Inter ExtraBold (800)',
      diagramFont: 'Virgil',
      codeFont: 'JetBrains Mono',
      fontSizePx: 64,
      strokeColor: '#000000',
      strokeWidthPx: 6,
    },
    colors: {
      primaryText: '#FFFFFF',
      activeWordHighlight: '#C5E86C', // Electric Lime
      secondaryKeywordHighlight: '#86EFAC', // Mint
      negativeOrGotchaHighlight: '#FCA5A5', // Coral Red
      dividerBorder: '#7C3AED', // Royal Purple
      canvasBackground: '#000000', // Pure Void
    },
    overlayAssets: {
      splitScreenFrame9x16: 'codingcat-course-split-frame-9x16.png',
      lowerThird16x9: 'codingcat-course-lower-third-16x9.png',
    },
  },
};

/**
 * OpusClip 4.0 REST API Helpers
 */
export async function listOpusBrandTemplates() {
  if (!OPUSCLIP_API_KEY) {
    return { configured: false, templates: [] };
  }
  const res = await fetch('https://api.opus.pro/api/brand-templates?q=mine', {
    headers: {
      Authorization: `Bearer ${OPUSCLIP_API_KEY}`,
      'x-opus-org-id': OPUSCLIP_ORG_ID,
    },
  });
  if (!res.ok) {
    throw new Error(`OpusClip GET /api/brand-templates failed (${res.status}): ${await res.text()}`);
  }
  const templates = await res.json();
  return { configured: true, templates };
}

export async function createOpusClipProject({
  videoUrl,
  brandTemplateId,
  clipDurationRange = [60, 90],
  curationPrompt = 'Extract the highest-retention technical explanations, architectural trade-offs, and concrete code gotchas.',
}) {
  if (!OPUSCLIP_API_KEY) {
    throw new Error('OPUSCLIP_API_KEY is not set in /home/alex/codingcat-social-agent/.env');
  }
  const payload = {
    videoUrl,
    ...(brandTemplateId ? { brandTemplateId } : {}),
    curationPref: {
      clipDurations: clipDurationRange,
      topicKeywords: [curationPrompt],
    },
  };
  const res = await fetch('https://api.opus.pro/api/clip-projects', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPUSCLIP_API_KEY}`,
      'x-opus-org-id': OPUSCLIP_ORG_ID,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`OpusClip POST /api/clip-projects failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

/**
 * Hybrid 9:16 Vertical Split-Screen Shorts Compositor (`1080x1920`)
 *
 * Takes an on-camera video of @alex.patterson (raw or cleaned up by OpusClip 4.0 Auto-Edit)
 * and composites it into the Top 45% (`1080x864`) while animating the course's Dark-Mode
 * Architecture Diagrams & TypeScript Code scenes in the Bottom 55% (`1080x1056`), separated
 * by a glowing Royal Purple (`#7C3AED`) + Electric Lime (`#C5E86C`) divider bar.
 */
export function renderHybridCourseShort9x16({
  presenterMp4Path,
  courseSlug,
  outputShortMp4Path,
  startTimeSec = 0,
  durationSec = 45,
}) {
  const FFMPEG_BIN = '/home/alex/codingcat-social-agent/bin/ffmpeg';
  const manifestPath = '/home/alex/Videos/CodingCat-Courses/courses-master-manifest.json';
  const courses = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const courseObj = courses.find((c) => c.slug === courseSlug);
  const firstLessonMp4 = courseObj?.lessons?.[0]?.localMp4;

  if (!firstLessonMp4 || !fs.existsSync(firstLessonMp4)) {
    throw new Error(`No rendered lesson MP4 found for course: ${courseSlug}`);
  }

  // Build FFmpeg complex filter:
  // - Input 0: Presenter on-camera video from OpusClip cropped/scaled to 1080x864 (Top 45%)
  // - Input 1: Animated Dark-Mode Architecture Diagram & TypeScript Code video (starting at 12s)
  //            scaled onto #000000 1080x1056 (Bottom 55%)
  // - Royal Purple (#7C3AED) 10px horizontal divider bar at y=858
  const filterComplex = [
    `[0:v]scale=1080:864:force_original_aspect_ratio=increase,crop=1080:864,setsar=1[top]`,
    `[1:v]scale=1060:-1:force_original_aspect_ratio=decrease,pad=1080:1056:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1[bottom]`,
    `[top][bottom]vstack=inputs=2,drawbox=x=0:y=858:w=1080:h=10:color=#7C3AED@1.0:t=fill[vout]`,
  ].join(';');

  const args = [
    '-y',
    '-ss', String(startTimeSec),
    '-t', String(durationSec),
    '-i', presenterMp4Path,
    '-stream_loop', '-1',
    '-ss', '12',
    '-t', String(durationSec),
    '-i', firstLessonMp4,
    '-filter_complex', filterComplex,
    '-map', '[vout]',
    '-map', '0:a',
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '20',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-shortest',
    outputShortMp4Path,
  ];

  execFileSync(FFMPEG_BIN, args, { stdio: 'ignore' });
  return outputShortMp4Path;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('CodingCat.dev x OpusClip 4.0 Pipeline Initialized.');
  console.log(`Org ID: ${OPUSCLIP_ORG_ID}`);
  console.log(`API Key Configured: ${Boolean(OPUSCLIP_API_KEY)}`);
  console.log(`Brand Kit Directory: ${BRAND_KIT_DIR}`);
}
