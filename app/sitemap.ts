import { MetadataRoute } from 'next'
import { getAllRoutes } from '@/lib/sitemap-utils'
import { getSiteUrl } from '@/lib/seoHelpers'
import { client } from '@/sanity/lib/client'
import { sitemapNewsPostsQuery } from '@/sanity/lib/queries'
import { newsItems } from '@/data/newsItems'
import { individualServices, corporateServices } from '@/data/services'

const COUNTRY_CODES = ['ke', 'ug', 'tz']

// Regenerate the sitemap at most once an hour, so newly published Sanity posts appear
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl()
  const now = new Date()

  // Static pages (scanned from the app directory)
  const routes = getAllRoutes()
  const staticEntries: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  // News posts: Sanity posts plus the local newsItems fallback.
  // Group pages live at /news-reports/[slug]; country pages at /[country]/updates/[slug].
  const sanityPosts: { slug: string; publishedAt?: string }[] = await client.fetch(sitemapNewsPostsQuery)
  const newsSlugs = new Map<string, Date>()
  for (const post of sanityPosts) {
    newsSlugs.set(post.slug, post.publishedAt ? new Date(post.publishedAt) : now)
  }
  for (const item of newsItems) {
    if (!newsSlugs.has(item.slug)) newsSlugs.set(item.slug, now)
  }

  const newsEntries: MetadataRoute.Sitemap = []
  for (const [slug, lastModified] of newsSlugs) {
    newsEntries.push({
      url: `${baseUrl}/news-reports/${slug}`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.6,
    })
    for (const country of COUNTRY_CODES) {
      newsEntries.push({
        url: `${baseUrl}/${country}/updates/${slug}`,
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.6,
      })
    }
  }

  // Service type pages and service detail pages, group and per country
  const serviceEntries: MetadataRoute.Sitemap = []
  const serviceTypes: { type: 'individual' | 'corporate'; slugs: string[] }[] = [
    { type: 'individual', slugs: Object.keys(individualServices) },
    { type: 'corporate', slugs: Object.keys(corporateServices) },
  ]
  const prefixes = ['', ...COUNTRY_CODES.map((c) => `/${c}`)]
  for (const prefix of prefixes) {
    for (const { type, slugs } of serviceTypes) {
      serviceEntries.push({
        url: `${baseUrl}${prefix}/services/${type}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: prefix ? 0.7 : 0.6,
      })
      for (const slug of slugs) {
        serviceEntries.push({
          url: `${baseUrl}${prefix}/services/${type}/${slug}`,
          lastModified: now,
          changeFrequency: 'monthly',
          priority: prefix ? 0.7 : 0.6,
        })
      }
    }
  }

  // Drop anything already listed (e.g. static routes that also match)
  const seen = new Set<string>()
  return [...staticEntries, ...newsEntries, ...serviceEntries].filter((entry) => {
    if (seen.has(entry.url)) return false
    seen.add(entry.url)
    return true
  })
}
