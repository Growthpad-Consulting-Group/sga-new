import type { Metadata } from 'next'
import ThankYouView from './ThankYouView'

export const metadata: Metadata = {
  title: 'Thank you | SGA Security Group',
  robots: { index: false, follow: false },
}

export default function ThankYouPage() {
  return <ThankYouView />
}
