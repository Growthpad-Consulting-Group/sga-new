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
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div>
                    <p className="text-sm md:text-base font-normal uppercase tracking-wide text-dark-charcoal">
                        {isIndividual ? 'Individual' : 'Corporate'} Services
                    </p>
                    <h1 className="mt-2 text-2xl md:text-3xl lg:text-4xl font-bold text-primary-orange">
                        {isIndividual ? 'Security Solutions for Individuals' : 'Integrated Security Solutions for Businesses'}
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm md:text-base text-dark-charcoal leading-relaxed">
                        {isIndividual
                            ? 'Protect your home, family and personal assets with our range of tailored security services, designed to provide peace of mind and reliable protection.'
                            : 'We provide comprehensive security solutions that help businesses protect their people, assets and operations through professional security services and specialised systems.'}
                    </p>
                </div>
                <Button href={switchHref} variant="solid" size="small" className="w-auto shrink-0">
                    Explore {isIndividual ? 'Corporate' : 'Individual'} Services
                </Button>
            </div>
            </div>
        </section>
    )
}
