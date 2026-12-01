'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'

export default function IndustriesHero(): React.JSX.Element {
  return (
    <section id="hero" className="relative bg-gray-100 pt-[129px] xl:pt-[153px] pb-0">
      <div className="relative h-[400px] w-full md:h-[480px] lg:h-[540px]">
        <Image
          src="/images/group/about/hero.png"
          alt="Industries served by SGA Security"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Dark wash so the text stays readable over the photo */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 pb-12 md:pb-16">
          <div className="container-fluid mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-left space-y-2 max-w-3xl"
            >
              <p className="text-sm md:text-base font-normal uppercase tracking-wide text-white/90">
                Industries We Serve
              </p>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">
                <span className="text-primary-orange">Security Solutions for Every Industry</span>
              </h1>
              <p className="text-sm md:text-base lg:text-sm xl:text-base text-white/90">
                Every sector faces distinct operational risks. SGA Security integrates vetted personnel, advanced surveillance technology, and tailored response protocols to safeguard people, assets, and business continuity across East Africa.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
