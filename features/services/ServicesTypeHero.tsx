'use client'

import Button from '@/components/ui/Button'

interface ServicesTypeHeroProps {
    country: string
    countryName: string
    type: string
    isIndividual: boolean
    description: string
    heroImage?: string
}

// Compact heading, with a button to the other services list on the right.
export default function ServicesTypeHero({
    country,
    isIndividual,
}: ServicesTypeHeroProps) {
    const switchHref = `${country ? `/${country}` : ''}/services/${isIndividual ? 'corporate' : 'individual'}`

    return (
        <section className="bg-gray-100 pt-40 pb-6 xl:pt-48 md:pb-8">
            <div className="container-fluid mx-auto">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                    <p className="text-sm md:text-base font-normal uppercase tracking-wide text-dark-charcoal">
                        {isIndividual ? 'Individual' : 'Corporate'} Services
                    </p>
                    <h1 className="mt-2 text-2xl md:text-3xl lg:text-4xl font-bold text-primary-orange">
                        {isIndividual ? 'Protecting You & Your Family' : 'Securing Your Business'}
                    </h1>
                </div>
                <Button href={switchHref} variant="solid" size="small" className="w-auto shrink-0">
                    Explore {isIndividual ? 'Corporate' : 'Individual'} Services
                </Button>
            </div>
            </div>
        </section>
    )
}
