'use client'

import Button from '@/components/ui/Button'
import { useEnquiryModal } from '@/contexts/EnquiryModalContext'

/** Closing banner on the country industries pages: invites a site risk assessment */
export default function IndustriesCta(): React.JSX.Element {
  const { openModal } = useEnquiryModal()

  return (
    <section className="container-fluid pb-16 md:pb-24 bg-light-grey">
      <div className="w-full p-6 md:p-8 rounded-2xl bg-primary-orange flex flex-col lg:flex-row items-center justify-between gap-5 shadow-xl shadow-primary-orange/20">
        <div className="text-center lg:text-left">
          <h3 className="text-xl md:text-2xl font-bold text-white mb-1">Secure Your Operations Across East Africa</h3>
          <p className="text-white text-sm md:text-base font-medium">
            Not sure which security setup fits your facility? Speak with our regional security specialists to schedule a tailored site risk assessment.
          </p>
        </div>
        <Button variant="white" size="small" onClick={openModal} className="w-auto">
          Request a Security Assessment
        </Button>
      </div>
    </section>
  )
}
