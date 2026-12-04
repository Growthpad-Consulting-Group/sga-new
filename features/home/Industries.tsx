'use client'

import { motion } from 'framer-motion'
import { Link } from 'next-view-transitions'
import Button from '@/components/ui/Button'
import CircleCarousel, { type CircleCarouselItem } from '@/components/ui/CircleCarousel'

// Same "Learn more" style as the products carousel
const ctaClass = 'inline-block px-5 py-2 rounded-full bg-primary-orange text-white font-semibold text-sm lg:text-xs hover:opacity-90 transition-opacity duration-300 ease-in-out'

export interface IndustryCarouselItem {
  slug?: string
  name: string
  icon: string
  image: string
}

interface IndustriesProps {
  backgroundColor?: string
  industries: IndustryCarouselItem[]
  countryName?: string
  ctaLink?: string
  subtext?: string
  /** Section ids on the industries page; undefined means every industry has one */
  sectionIds?: string[]
}

export default function Industries({
  backgroundColor = 'bg-white',
  industries,
  countryName = 'Kenya',
  ctaLink = '#industries',
  subtext,
  sectionIds,
}: IndustriesProps) {
  // Each card opens its section on the industries page (sections use the industry slug as id).
  // Cards with no section on that page stay unlinked and show no "Learn more" button.
  const items: CircleCarouselItem[] = industries.map((industry) => {
    const hasSection = !!industry.slug && (!sectionIds || sectionIds.includes(industry.slug))
    const href = hasSection ? `${ctaLink}#${industry.slug}` : undefined
    return {
      key: industry.name,
      title: industry.name,
      imageUrl: industry.image,
      href,
      action: href ? (
        <Link href={href} className={ctaClass}>
          Learn more
        </Link>
      ) : undefined,
    }
  })

  return (
    <section id="industries" className={`flex items-center justify-center ${backgroundColor} relative min-h-[85vh] py-12 md:py-16 overflow-x-hidden`}>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="container-fluid mx-auto"
      >
        <CircleCarousel
          title="Industries We Serve"
          description={subtext ?? `Beyond homes, we provide tailored solutions for businesses, institutions, and real estate developments across ${countryName}.`}
          items={items}
        />

        <div className="flex justify-center mt-12 md:mt-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Button href={ctaLink} variant="solid" size="small">
              Find Your Industry Solution
            </Button>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
