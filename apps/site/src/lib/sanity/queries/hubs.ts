import { defineQuery } from "groq";

export const picksIndexQuery = defineQuery(`
  *[_type == "podcast" && !(_id in path("drafts.**")) && defined(slug.current) && count(pick) > 0] | order(date desc)[0...200] {
    _id,
    title,
    "slug": slug.current,
    date,
    youtube,
    pick[]{
      _key,
      name,
      site,
      user->{
        _id,
        _type,
        "title": coalesce(title, "Anonymous"),
        "slug": slug.current
      }
    }
  }
`);

export const learningPathsContentQuery = defineQuery(`
  *[_type in ["course", "post", "podcast"] && !(_id in path("drafts.**")) && defined(slug.current) && coalesce(archived, false) != true && (_type != "course" || defined(youtube) || count(sections[].lesson) > 0)] | order(date desc)[0...160] {
    _id,
    _type,
    "title": coalesce(title, "Untitled"),
    "slug": slug.current,
    excerpt,
    quickAnswer,
    date,
    youtube,
    "duration": transcript->duration
  }
`);

export const transcriptsIndexQuery = defineQuery(`
  *[_type == "podcast" && !(_id in path("drafts.**")) && defined(slug.current) && defined(transcript->fullText)] | order(date desc)[0...250] {
    _id,
    title,
    "slug": slug.current,
    season,
    episode,
    date,
    youtube,
    "duration": transcript->duration,
    "durationSeconds": transcript->durationSeconds,
    "summary": coalesce(transcript->summary, excerpt),
    "chapters": transcript->chapters[]{
      start,
      timestamp,
      title
    }
  }
`);

export const diagramsGalleryQuery = defineQuery(`
  *[_type in ["post", "course", "lesson"] && !(_id in path("drafts.**")) && coalesce(archived, false) != true && count(content[_type == "code" && (language == "mermaid" || code match "*flowchart*" || code match "*sequenceDiagram*")]) > 0] | order(date desc)[0...30] {
    _id,
    _type,
    "title": coalesce(title, "Untitled"),
    "slug": slug.current,
    youtube,
    "courseSlug": select(_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^._id)][0].slug.current, null),
    "blocks": content[_type == "code" && (language == "mermaid" || code match "*flowchart*" || code match "*sequenceDiagram*")]{
      _key,
      filename,
      language,
      code
    }
  }
`);

export const startersLinkedDocsQuery = defineQuery(`
  *[_type in ["post", "course"] && !(_id in path("drafts.**")) && coalesce(archived, false) != true && slug.current in [
    "nano-banana-3-layers-svg-8k-interactions-api",
    "running-11-persistent-ai-agents-with-kiro-crew-on-aws",
    "firebase-app-check-web",
    "sveltekit-firebase",
    "svelte",
    "webmcp-browser-native-model-context-protocol-guide",
    "gemini-decision-2-eap-to-ga-codingcat-dev"
  ]] {
    _id,
    _type,
    "title": coalesce(title, "Untitled"),
    "slug": slug.current,
    youtube
  }
`);
