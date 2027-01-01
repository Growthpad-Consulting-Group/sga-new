import './styles/globals.css'
import Header from '@/components/layout/Header'
import ConditionalHeader from '@/components/layout/ConditionalHeader'
import ConditionalFooter from '@/components/layout/ConditionalFooter'
import { EnquiryModalProvider } from '@/contexts/EnquiryModalContext'
import { CVModalProvider } from '@/contexts/CVModalContext'
import { CountryProvider } from '@/contexts/CountryContext'
import { CountryModalProvider } from '@/contexts/CountryModalContext'
import { headers } from 'next/headers'
import { getCanonicalUrl, formatHrefLangLinks, getCountryMetadata, getSiteUrl } from '@/lib/seoHelpers'
import { organizationSchema } from '@/lib/structuredData'
import JsonLd from '@/components/seo/JsonLd'
import { ReactNode } from 'react'
import type { Metadata } from 'next'
import { ViewTransitions } from 'next-view-transitions'
import SmoothAnchorScroll from '@/components/ui/SmoothAnchorScroll'
import Analytics from '@/components/analytics/Analytics'
import { getAllJobPostings } from '@/lib/sanity'

const SITE_NAME = 'SGA Security Group'
const SITE_DESCRIPTION = 'Professional security services across Kenya, Uganda, and Tanzania. Trusted protection for businesses and communities.'

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  verification: {
    google: '3FNJ5JRN9-6WMC70K8yWC5Q6gEqgJdW90d6S0LvcjYA',
  },
  title: 'SGA Security Group - Leading Security Solutions in East Africa',
  description: SITE_DESCRIPTION,
  openGraph: {
    siteName: SITE_NAME,
    title: 'SGA Security Group - Leading Security Solutions in East Africa',
    description: SITE_DESCRIPTION,
    url: getSiteUrl(),
    type: 'website',
    images: ['/images/group/about/hero.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SGA Security Group - Leading Security Solutions in East Africa',
    description: SITE_DESCRIPTION,
    images: ['/images/group/about/hero.png'],
  },
  icons: {
    icon: '/images/logo.svg',
    shortcut: '/images/logo.svg',
    apple: '/images/logo.svg',
  },
}

interface RootLayoutProps {
  children: ReactNode
}

export default async function RootLayout({ children }: RootLayoutProps) {
  // Extract country from middleware header (Next.js 15+ requires await)
  const headersList = await headers()
  const country = headersList.get('x-country') || 'ke'
  const pathname = headersList.get('x-pathname') || '/'

  // Get country metadata for locale
  const countryMeta = getCountryMetadata(country)
  // The helpers add the country prefix themselves, so strip it from the path first
  const pagePath = pathname.replace(/^\/(ke|ug|tz)(?=\/|$)/, '') || '/'
  const canonicalUrl = getCanonicalUrl(country, pagePath)
  const hrefLangLinks = formatHrefLangLinks(pagePath)

  // Open job titles for the CV form come from Sanity, the source of truth
  const jobs = await getAllJobPostings().catch(() => [])
  const jobTitles = Array.from(new Set(jobs.map((job) => job.title)))

  // Determine if it's a country-specific layout that needs overlay header
  const isCountryPage = pathname.startsWith('/ke') || pathname.startsWith('/ug') || pathname.startsWith('/tz')

  return (
    <ViewTransitions>
    <html lang={countryMeta.locale.split('_')[0]}>
      <head>
        {/* Canonical URL */}
        <link rel="canonical" href={canonicalUrl} />

        {/* Hreflang tags for alternate country versions */}
        {hrefLangLinks.map((link) => (
          <link
            key={link.key}
            rel={link.rel}
            hrefLang={link.hrefLang}
            href={link.href}
          />
        ))}

        {/* Organization details for search engines */}
        <JsonLd data={organizationSchema()} />

        {/* Country-specific metadata */}
        <meta name="geo.region" content={countryMeta.region} />
        <meta name="geo.placename" content={countryMeta.name} />
      </head>
      <body>
        <Analytics />
        <SmoothAnchorScroll />
        <CountryProvider country={country}>
          <CountryModalProvider>
            <EnquiryModalProvider>
              <CVModalProvider jobTitles={jobTitles}>
                <ConditionalHeader />
                <main className={isCountryPage ? "" : ""}>
                  {children}
                </main>
                <ConditionalFooter />
              </CVModalProvider>
            </EnquiryModalProvider>
          </CountryModalProvider>
        </CountryProvider>
      </body>
    </html>
    </ViewTransitions>
  )
}
