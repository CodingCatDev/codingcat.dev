/**
 * GROQ projection partials shared across query files.
 *
 * These are interpolated into `defineQuery` template literals. Sanity TypeGen
 * resolves const interpolation, including across module boundaries, so the
 * generated result types stay accurate, verified against this layout.
 */

export const baseFieldsNoContent = `
  _id,
  _type,
  _updatedAt,
  "status": select(_originalId in path("drafts.**") => "draft", "published"),
  "title": coalesce(title, "Untitled"),
  "slug": slug.current,
  excerpt,
  coverImage,
  ogImage,
  "date": coalesce(date, _createdAt),
  tags[]{
    label,
    value
  }
`;

export const personRefFields = `
  _id,
  _type,
  "title": coalesce(title, "Anonymous"),
  "slug": slug.current,
  coverImage,
  socials,
  websites
`;

export const sponsorRefFields = `
  _id,
  _type,
  "title": coalesce(title, "Anonymous"),
  "slug": slug.current,
  excerpt,
  coverImage,
  url
`;

/** Resolves internalLink markDefs to hrefs; keep in sync with lib/sanity/resolve-href.ts. */
export const portableTextFields = `
  content[]{
    ...,
    markDefs[]{
      ...,
      _type == "internalLink" => {
        @.reference->_type == "page" => {
          "href": "/" + @.reference->slug.current
        },
        @.reference->_type == "lesson" => {
          "href": coalesce(
            "/course/" + *[_type == "course" && ^.reference._ref in sections[].lesson[]._ref][0].slug.current + "/lesson/" + @.reference->slug.current,
            "/lesson/" + @.reference->slug.current
          )
        },
        @.reference->_type != "page" && @.reference->_type != "lesson" && defined(@.reference->_type) && defined(@.reference->slug.current) => {
          "href": "/" + @.reference->_type + "/" + @.reference->slug.current
        }
      },
    }
  }
`;

export const contentFields = `
  ${portableTextFields},
  author[]->{
    ${personRefFields}
  },
  devto,
  hashnode,
  tags[]{
    _key,
    label,
    value
  },
  sponsor[]->{
    ${sponsorRefFields}
  },
  videoCloudinary,
  youtube,
  relatedVideo{
    title,
    description,
    youtube,
    reference->{
      _id,
      _type,
      "title": coalesce(title, "Untitled"),
      "slug": slug.current,
      excerpt,
      coverImage,
      youtube
    }
  },
  relatedContent[]->{
    ${baseFieldsNoContent},
    youtube,
    tags[]{
      label,
      value
    },
    author[]->{
      ${personRefFields}
    },
    guest[]->{
      ${personRefFields}
    }
  },
  transcript->{
    _id,
    title,
    duration,
    durationSeconds,
    status,
    summary,
    fullText,
    chapters,
    cues,
    statistics
  },
  quickAnswer,
  testedOn{
    verifiedDate,
    versions,
    repoUrl
  },
  faqs[]{
    question,
    answer
  }
`;

export const podcastFields = `
  episodeNumber,
  season,
  episode,
  recordingDate,
  guest[]->{
    ${personRefFields}
  },
  pick[]{
    user->{
      _id,
      _type,
      "title": coalesce(title, "Anonymous"),
      "slug": slug.current
    },
    name,
    site
  },
  spotify,
  listenLinks
`;

export const userFields = `
  socials,
  websites
`;

export const userRelated = `
  "related":{
    "podcast": *[_type == "podcast" && references(^._id) && defined(slug.current)] | order(date desc, _updatedAt desc) [0...8] {
      ${baseFieldsNoContent},
      author[]->{ ${personRefFields} },
      guest[]->{ ${personRefFields} }
    },
    "post": *[_type == "post" && references(^._id) && defined(slug.current)] | order(date desc, _updatedAt desc) [0...8] {
      ${baseFieldsNoContent},
      author[]->{ ${personRefFields} }
    },
  }
`;

export const sponsorRelated = `
  "related":{
    "podcast": *[_type == "podcast" && references(^._id) && defined(slug.current)] | order(date desc, _updatedAt desc) [] {
      ${baseFieldsNoContent},
      author[]->{ ${personRefFields} },
      guest[]->{ ${personRefFields} }
    },
    "post": *[_type == "post" && references(^._id) && defined(slug.current)] | order(date desc, _updatedAt desc) [] {
      ${baseFieldsNoContent},
      author[]->{ ${personRefFields} }
    },
  }
`;

/**
 * Trimmed field set for feeds: only what is serialized into RSS/JSON.
 * Avoids dereferencing sponsors, tags and video metadata that never appear.
 */
export const rssContentFields = `
  ${portableTextFields},
  author[]->{
    "title": coalesce(title, "Anonymous"),
    "slug": slug.current,
  }
`;
