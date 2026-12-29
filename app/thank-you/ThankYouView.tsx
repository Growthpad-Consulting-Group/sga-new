'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Icon } from '@iconify/react'
import { readSubmissionConfirmation, type SubmissionConfirmation } from '@/lib/submissionConfirmation'

const FALLBACK: SubmissionConfirmation = {
  title: 'Thank you for getting in touch',
  message: 'We have received your submission and will be in touch.',
}

export default function ThankYouView() {
  const [confirmation, setConfirmation] = useState<SubmissionConfirmation | null>(null)

  useEffect(() => {
    setConfirmation(readSubmissionConfirmation() ?? FALLBACK)
  }, [])

  if (!confirmation) return null

  return (
    // Top padding clears the fixed site header
    <main className="flex min-h-[70vh] items-center justify-center px-6 pb-24 pt-44">
      <div role="status" className="flex max-w-xl flex-col items-center gap-4 text-center">
        <Icon icon="mdi:check-circle" className="h-16 w-16 text-primary-orange" aria-hidden="true" />
        <h1 className="text-3xl font-bold text-gray-900">{confirmation.title}</h1>
        <p className="text-gray-600">{confirmation.message}</p>
        {confirmation.reference && (
          <p className="text-sm text-gray-700">
            Your reference: <span className="font-semibold">{confirmation.reference}</span>
          </p>
        )}
        <Link
          href="/"
          className="mt-4 inline-flex items-center rounded-full bg-primary-orange px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          Back to home
        </Link>
      </div>
    </main>
  )
}
