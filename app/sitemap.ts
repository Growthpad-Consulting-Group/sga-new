import { MetadataRoute } from 'next'
import { getAllRoutes } from '@/lib/sitemap-utils'
import { getSiteUrl } from '@/lib/seoHelpers'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl()
  
  // Automatically scan all routes from the app directory
  const routes = getAllRoutes()

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))
}
