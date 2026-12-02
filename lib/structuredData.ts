import { getSiteUrl } from './seoHelpers'
import { countries, socialLinks } from '@/data/nav'

// Organization details shared by every page, for search engines and the knowledge panel
export function organizationSchema(): Record<string, unknown> {
  const siteUrl = getSiteUrl()
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'SGA Security Group',
    url: siteUrl,
    logo: `${siteUrl}/images/logo.svg`,
    description: 'Professional security services across Kenya, Uganda and Tanzania: guarding, alarm response, CCTV, cash management, courier, close protection and more.',
    areaServed: countries.map((country) => ({ '@type': 'Country', name: country.name })),
    sameAs: socialLinks.map((link) => link.url),
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+254111024000',
      contactType: 'customer service',
      areaServed: ['KE', 'UG', 'TZ'],
    },
  }
}

// Breadcrumb trail for a page, e.g. Corporate Services > Guarding Services
export function breadcrumbSchema(items: { label: string; href?: string }[]): Record<string, unknown> {
  const siteUrl = getSiteUrl()
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${siteUrl}${item.href}` } : {}),
    })),
  }
}
