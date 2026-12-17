'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Icon } from '@iconify/react'
import { Link } from 'next-view-transitions'
import Button from '@/components/ui/Button'
import JobApplicationModal from '@/features/careers/JobApplicationModal'
import type { JobListing } from '@/features/careers/loadJobCards'

interface JobDetailPageProps {
  job: JobListing
  /** Where the back link goes, e.g. "/careers" or "/ke/careers" */
  backHref: string
}

const Section = ({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) => (
  <div>
    <h2 className="text-xl md:text-2xl font-bold text-dark-charcoal mb-4 flex items-center gap-2">
      <Icon icon={icon} className="w-6 h-6 text-primary-orange" />
      {title}
    </h2>
    {children}
  </div>
)

const BulletList = ({ items }: { items: string[] }) => (
  <ul className="list-disc list-outside pl-5 space-y-2 text-gray-700 leading-relaxed">
    {items.map((item, idx) => (
      <li key={idx}>{item}</li>
    ))}
  </ul>
)

export default function JobDetailPage({ job, backHref }: JobDetailPageProps) {
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false)

  const details = [
    { icon: 'mdi:map-marker-outline', label: 'Location', value: job.location },
    { icon: 'mdi:briefcase-outline', label: 'Job type', value: job.jobtype },
    { icon: 'mdi:calendar-outline', label: 'Posted', value: job.date },
    ...(job.deadlineLabel ? [{ icon: 'mdi:calendar-clock', label: 'Apply by', value: job.deadlineLabel }] : []),
  ]

  return (
    <>
      <section className="bg-white pt-40 pb-12 border-b border-gray-200">
        <div className="container-fluid">
          <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-semibold uppercase text-primary-orange hover:underline mb-6">
            <Icon icon="mdi:arrow-left" className="w-4 h-4" />
            All open positions
          </Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-dark-charcoal mb-2 max-w-4xl">{job.title}</h1>
            <p className="text-gray-600 text-sm md:text-base">{job.jobtype}</p>
          </motion.div>
        </div>
      </section>

      <section className="bg-white py-12 md:py-16">
        <div className="container-fluid">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-10">
              <Section icon="mdi:file-document-outline" title="Job summary">
                <p className="text-gray-700 leading-relaxed text-lg">{job.summary}</p>
              </Section>

              {job.responsibilities && job.responsibilities.length > 0 && (
                <Section icon="mdi:clipboard-list-outline" title="Key responsibilities">
                  <BulletList items={job.responsibilities} />
                </Section>
              )}

              {job.requirements && job.requirements.length > 0 && (
                <Section icon="mdi:check-circle-outline" title="Requirements">
                  <BulletList items={job.requirements} />
                </Section>
              )}
            </div>

            <aside className="lg:sticky lg:top-32 h-fit bg-gray-50 border border-gray-200 rounded-lg p-6 space-y-5">
              <h2 className="text-lg font-bold text-dark-charcoal">Job details</h2>
              <dl className="space-y-4">
                {details.map((item) => (
                  <div key={item.label} className="flex items-start gap-3">
                    <Icon icon={item.icon} className="w-5 h-5 text-primary-orange mt-0.5 shrink-0" />
                    <div>
                      <dt className="text-sm font-semibold text-gray-800">{item.label}</dt>
                      <dd className="text-gray-600">{item.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <Button variant="solid" size="small" arrow={false} onClick={() => setIsApplicationModalOpen(true)} className="w-full">
                Apply now
              </Button>
            </aside>
          </div>
        </div>
      </section>

      <JobApplicationModal
        isOpen={isApplicationModalOpen}
        onClose={() => setIsApplicationModalOpen(false)}
        job={job}
      />
    </>
  )
}
