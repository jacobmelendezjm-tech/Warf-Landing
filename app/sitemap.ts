import type { MetadataRoute } from "next"

import { pages, siteUrl } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({ url: siteUrl + p.path, lastModified: p.updated }))
}
