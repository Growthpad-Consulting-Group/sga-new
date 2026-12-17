import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import JobDetailPage from '@/features/careers/JobDetailPage'
import FloatingWhatsApp from '@/components/ui/FloatingWhatsApp'
import JsonLd from '@/components/seo/JsonLd'
import { toJobListing } from '@/features/careers/loadJobCards'
import { countries } from '@/data/countries-data'
import { getJobPostingBySlug } from '@/lib/sanity'
import { jobPostingSchema } from '@/lib/structuredData'

interface Props {
  params: Promise<{ country: string; slug: string }>
}

export const revalidate = 60

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, slug } = await params
  const c = countries[country]
  const job = c ? await getJobPostingBySlug(slug) : null
  if (!job || job.country !== c.name) return {}
  return {
    title: `${job.title} - Careers at SGA Security ${c.name}`,
    description: job.summary,
  }
}

export default async function CountryJobPage({ params }: Props) {
  const { country, slug } = await params
  const c = countries[country]
  if (!c) notFound()

  const job = await getJobPostingBySlug(slug)
  // Only show the role on its own country's pages
  if (!job || job.country !== c.name) notFound()

  return (
    <>
      <JsonLd data={jobPostingSchema(job, `/${country}/careers/${slug}`)} />
      <JobDetailPage job={toJobListing(job)} backHref={`/${country}/careers`} />
      <FloatingWhatsApp
        singleCountry={true}
        country={c.name}
        phone={c.whatsapp}
        url={c.whatsappUrl}
        flag={c.flag}
      />
    </>
  )
}
