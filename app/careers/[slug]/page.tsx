import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import JobDetailPage from '@/features/careers/JobDetailPage'
import FloatingWhatsApp from '@/components/ui/FloatingWhatsApp'
import JsonLd from '@/components/seo/JsonLd'
import { toJobListing } from '@/features/careers/loadJobCards'
import { getJobPostingBySlug } from '@/lib/sanity'
import { jobPostingSchema } from '@/lib/structuredData'

interface Props {
  params: Promise<{ slug: string }>
}

export const revalidate = 60

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const job = await getJobPostingBySlug(slug)
  if (!job) return {}
  return {
    title: `${job.title} - Careers at SGA Security Group`,
    description: job.summary,
  }
}

export default async function CareerJobPage({ params }: Props) {
  const { slug } = await params
  const job = await getJobPostingBySlug(slug)
  if (!job) notFound()

  return (
    <>
      <JsonLd data={jobPostingSchema(job, `/careers/${slug}`)} />
      <JobDetailPage job={toJobListing(job)} backHref="/careers" />
      <FloatingWhatsApp />
    </>
  )
}
