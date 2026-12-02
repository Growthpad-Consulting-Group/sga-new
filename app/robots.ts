import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/seoHelpers'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/studio'],
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  }
}
