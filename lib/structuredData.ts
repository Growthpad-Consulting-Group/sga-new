import { getSiteUrl } from './seoHelpers'
import type { JobPosting } from './sanity'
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

const EMPLOYMENT_TYPES: Record<string, string> = {
  'Full-Time': 'FULL_TIME',
  'Part-Time': 'PART_TIME',
  Contract: 'CONTRACTOR',
  Temporary: 'TEMPORARY',
  Internship: 'INTERN',
  'Shift-Based': 'OTHER',
}

// JobPosting data for a job detail page, so open roles can appear in Google Jobs
export function jobPostingSchema(job: JobPosting, path: string): Record<string, unknown> {
  const siteUrl = getSiteUrl()
  const description = [job.summary, ...(job.responsibilities ?? [])].join('\n')
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description,
    identifier: { '@type': 'PropertyValue', name: 'SGA Security Group', value: job._id },
    datePosted: job.publishedAt,
    ...(job.applicationDeadline ? { validThrough: job.applicationDeadline } : {}),
    employmentType: EMPLOYMENT_TYPES[job.employmentType] ?? 'OTHER',
    hiringOrganization: { '@type': 'Organization', name: 'SGA Security Group', sameAs: siteUrl },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.city,
        addressCountry: countries.find((c) => c.name === job.country)?.code.toUpperCase() ?? job.country,
      },
    },
    url: `${siteUrl}${path}`,
  }
}
