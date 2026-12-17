import { defineQuery } from "groq";
import { baseFieldsNoContent, rssContentFields } from "./shared";

/**
 * The Next app had a single rssQuery taking a $type parameter, which widens the
 * generated result to a union of every document type. Split per type so the
 * feed builders get precise types.
 */
export const rssPostQuery =
	defineQuery(`*[_type == "post" && _id != $skip && defined(slug.current)] | order(date desc) [$offset...$limit] {
  ${baseFieldsNoContent},
  ${rssContentFields},
}`);

export const rssPodcastQuery =
	defineQuery(`*[_type == "podcast" && _id != $skip && defined(slug.current)] | order(date desc) [$offset...$limit] {
  ${baseFieldsNoContent},
  ${rssContentFields},
  episodeNumber,
  season,
  episode,
  spotify,
}`);

export const rssAllQuery =
	defineQuery(`*[_type in ["post", "podcast"] && _id != $skip && defined(slug.current)] | order(date desc) [$offset...$limit] {
  ${baseFieldsNoContent},
  ${rssContentFields},
}`);

export const sitemapQuery =
	defineQuery(`*[_type in ["author", "course", "guest", "newsletter", "page", "podcast", "post", "sponsor"] && defined(slug.current) && (_type != "course" || coalesce(archived, false) != true)] | order(_type asc) | order(_updatedAt desc) {
  _type,
  _updatedAt,
  "slug": slug.current,
  title,
  excerpt,
  tags[]{
    label,
    value
  },
  _type in ["guest", "sponsor", "page"] => {
    "bodyCharCount": coalesce(length(pt::text(content)), 0),
    "refCount": select(
      _type in ["guest", "sponsor"] => count(*[_type in ["post", "podcast", "course"] && references(^._id) && defined(slug.current)]),
      1
    )
  },
  _type == "course" => {
    archived,
    "hasVideo": defined(youtube) || defined(videoCloudinary),
    "lessonEntries": sections[].lesson[]->{
      "slug": slug.current,
      title,
      excerpt,
      tags[]{
        label,
        value
      },
      "hasVideo": defined(youtube) || defined(videoCloudinary),
      "bodyCharCount": coalesce(length(pt::text(content)), 0)
    }
  }
}`);
