'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'

interface AboutHeroProps {
    countryName: string
    imageUrl?: string
}

// Years of operation per country
const yearsByCountry: Record<string, number> = {
    Kenya: 55,
    Uganda: 42,
    Tanzania: 42,
}

// Country-specific hero copy. Countries not listed keep the default heading and line.
const countryCopy: Record<string, { heading: string; subheading: string; body: string }> = {
    Kenya: {
        heading: 'Over 55 years of pioneering security in Kenya',
        subheading: 'Proven protection for residential estates, enterprises, and critical infrastructure',
        body: 'From professional guarding and electronic surveillance to rapid alarm response, we deliver round-the-clock security solutions tailored to Kenyan homes and organizations.',
    },
    Uganda: {
        heading: 'Decades of trusted protection across Uganda',
        subheading: 'Integrated security solutions for over 42 yrs built for homes, businesses, and institutions',
        body: 'We combine trained guarding personnel, smart alarm systems, and 24/7 rapid response to safeguard people, property, and operations nationwide.',
    },
    Tanzania: {
        heading: 'Reliable security solutions across Tanzania',
        subheading: 'Safeguarding commercial operations, industrial sites, and residential communities for over 42 years',
        body: 'Backed by East Africa\'s leading security network, we provide disciplined guarding teams, advanced monitoring, and rapid response to keep your people and assets secure 24/7.',
    },
}

export default function AboutHero({
    countryName,
    imageUrl = '/images/group/about/hero.png'
}: AboutHeroProps) {
    return (
        <section id="hero" className="relative bg-gray-100 pt-[129px] xl:pt-[153px] pb-0">
            <div className="relative w-full h-[400px] md:h-[480px] lg:h-[540px] overflow-hidden bg-dark-charcoal text-white">
            <Image
                src={imageUrl}
                alt={`SGA Security ${countryName} - Security Excellence Since 1969`}
                fill
                className="object-cover"
                priority
                sizes="100vw"
            />
            {/* Dark wash so the text stays readable over the photo */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 pb-12 md:pb-16">
                <div className="container-fluid mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="text-left space-y-2 max-w-4xl"
                    >
                        <p className="text-sm md:text-base font-normal uppercase tracking-wide text-white/90">
                            {countryCopy[countryName]?.heading ?? `About SGA Security ${countryName}`}
                        </p>
                        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">
                            <span className="text-primary-orange">{countryCopy[countryName]?.subheading ?? 'Security That Matters'}</span>
                        </h1>
                        {countryCopy[countryName] ? (
                            <>
                                <p className="text-sm md:text-base lg:text-sm xl:text-base text-white/90">
                                    {countryCopy[countryName].body}
                                </p>
                            </>
                        ) : (
                            <p className="text-sm md:text-base lg:text-sm xl:text-base text-white/90">
                                Over {yearsByCountry[countryName] ?? 55} years of trusted, integrated security for homes, businesses, and institutions across {countryName}.
                            </p>
                        )}
                    </motion.div>
                </div>
            </div>
            </div>
        </section>
    )
}
