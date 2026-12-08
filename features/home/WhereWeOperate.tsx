'use client'

import { motion } from 'framer-motion'
import { Icon } from '@iconify/react'
import dynamic from 'next/dynamic'
import { useRef } from 'react'
import { Link } from 'next-view-transitions'
import type { InteractiveMapRef } from '@/features/home/InteractiveMap'

const InteractiveMap = dynamic(() => import('@/features/home/InteractiveMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full rounded-lg bg-gray-200 animate-pulse flex items-center justify-center">
      <p className="text-gray-500">Loading map...</p>
    </div>
  )
})

export default function WhereWeOperate(): React.JSX.Element {
  const mapRef = useRef<InteractiveMapRef>(null)

  const handleCountryClick = (country: string) => {
    mapRef.current?.selectLocationByCountry(country)
  }
  return (
    <section id="where-we-operate" className="flex items-center justify-center relative min-h-[85vh] py-12 md:py-20 overflow-x-hidden">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="container-fluid mx-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 md:mb-14"
        >
          <p className="text-sm xl:text-base font-medium text-dark-charcoal uppercase tracking-wider mb-2">
            Where We Operate
          </p>
          <div className="section-title-container">
            <h3 className="section-title text-2xl md:text-3xl lg:text-4xl font-bold text-primary-orange">
              Protecting East Africa
            </h3>
          </div>
          <p className="mt-3 text-sm md:text-base text-dark-charcoal leading-relaxed">
            With operations across Kenya, Uganda and Tanzania, we provide reliable security services supported by regional experience and local expertise.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-3 flex flex-col lg:col-span-2"
          >
            <div className="flex flex-col gap-3 pt-2 flex-1 overflow-y-auto max-w-md">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.15,
                  ease: "easeOut",
                  opacity: { duration: 0.5, delay: 0.1 },
                  y: { duration: 0.15 }
                }}
                onClick={() => handleCountryClick('Kenya')}
                className="bg-primary-orange rounded-xl p-4 md:p-4 xl:p-5 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-[translate,box-shadow] duration-500 ease-out cursor-pointer border border-white/10"
              >
                <h4 className="text-base md:text-lg xl:text-xl font-bold text-white mb-1 flex items-center gap-2">
                  <Icon
                    icon="emojione:flag-for-kenya"
                    className="w-7 h-7 xl:w-8 xl:h-8 text-white group-hover:opacity-100 transition-opacity duration-300"
                  />
                  Kenya
                </h4>
                <p className="text-sm xl:text-base text-white/90 leading-snug mb-2">
                  Headquartered in Nairobi with full nationwide coverage and rapid response.
                </p>
                <Link
                  href="/ke"
                  className="inline-block text-white text-xs font-semibold hover:underline uppercase tracking-wide"
                >
                  Explore Kenya <Icon icon="iconoir:arrow-right-circle" className="inline-block ml-1 w-5 h-5" />
                </Link>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.15,
                  ease: "easeOut",
                  opacity: { duration: 0.5, delay: 0.2 },
                  y: { duration: 0.15 }
                }}
                onClick={() => handleCountryClick('Uganda')}
                className="bg-primary-orange rounded-xl p-4 md:p-4 xl:p-5 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-[translate,box-shadow] duration-500 ease-out cursor-pointer border border-white/10"
              >
                <h4 className="text-base md:text-lg xl:text-xl font-bold text-white mb-1 flex items-center gap-2">
                  <Icon
                    icon="emojione:flag-for-uganda"
                    className="w-7 h-7 xl:w-8 xl:h-8 text-white group-hover:opacity-100 transition-opacity duration-300"
                  />
                  Uganda
                </h4>
                <p className="text-sm xl:text-base text-white/90 leading-snug mb-2">
                  Integrated guarding, alarm response, and monitoring across major hubs.
                </p>
                <Link
                  href="/ug"
                  className="inline-block text-white text-xs font-semibold hover:underline uppercase tracking-wide"
                >
                  Explore Uganda <Icon icon="iconoir:arrow-right-circle" className="inline-block ml-1 w-5 h-5" />
                </Link>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.15,
                  ease: "easeOut",
                  opacity: { duration: 0.5, delay: 0.3 },
                  y: { duration: 0.15 }
                }}
                onClick={() => handleCountryClick('Tanzania')}
                className="bg-primary-orange rounded-xl p-4 md:p-4 xl:p-5 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-[translate,box-shadow] duration-500 ease-out cursor-pointer border border-white/10"
              >
                <h4 className="text-base md:text-lg xl:text-xl font-bold text-white mb-1 flex items-center gap-2">
                  <Icon
                    icon="emojione:flag-for-tanzania"
                    className="w-7 h-7 xl:w-8 xl:h-8 text-white group-hover:opacity-100 transition-opacity duration-300"
                  />
                  Tanzania
                </h4>
                <p className="text-sm xl:text-base text-white/90 leading-snug mb-2">
                  Coast-to-inland security operations built for commercial and residential sites.
                </p>
                <Link
                  href="/tz"
                  className="inline-block text-white text-xs font-semibold hover:underline uppercase tracking-wide"
                >
                  Explore Tanzania <Icon icon="iconoir:arrow-right-circle" className="inline-block ml-1 w-5 h-5" />
                </Link>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mx-auto w-full lg:col-span-3 lg:max-w-[58%] xl:max-w-[55%] flex flex-col justify-center items-center lg:items-end h-[420px] md:h-[480px] lg:h-full self-center"
          >
            <InteractiveMap ref={mapRef} />
          </motion.div>
        </div>
      </motion.div >
    </section >
  )
}

