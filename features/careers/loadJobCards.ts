import { getAllJobPostings, type JobPosting } from '@/lib/sanity'
import { formatLongDate } from '@/lib/formatDate'

export interface JobListing {
  _id: string
  slug: string
  location: string
  country: string
  city: string
  department: string
  title: string
  jobtype: string
  summary: string
  date: string
  responsibilities?: string[]
  requirements?: string[]
  applicationDeadline?: string
  deadlineLabel?: string
}

// Shape one Sanity job posting for the listing cards, the detail page and the apply form
export function toJobListing(job: JobPosting): JobListing {
  return {
    _id: job._id,
    slug: job.slug?.current ?? '',
    location: `${job.city}, ${job.country}`,
    country: job.country,
    city: job.city,
    department: job.department,
    title: job.title,
    jobtype: `${job.department} • ${job.employmentType}`,
    summary: job.summary,
    date: formatLongDate(job.publishedAt),
    responsibilities: job.responsibilities,
    requirements: job.requirements,
    applicationDeadline: job.applicationDeadline,
    deadlineLabel: job.applicationDeadline ? formatLongDate(job.applicationDeadline) : undefined,
  }
}

// Shared by the group careers page and the country careers pages
export async function loadJobCards(): Promise<JobListing[]> {
  return (await getAllJobPostings()).map(toJobListing)
}
