'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Icon } from '@iconify/react'
import Image from 'next/image'
export interface AccordionItem {
  id?: string
  title: string
  description: string
  image?: string
  /** Clients for this industry. When set, the right panel shows their logos instead of the image. */
  clients?: { name: string; logo?: string }[]
}

interface WhyChooseUsProps {
  countryName?: string
  backgroundColor?: string
  accordionItems?: AccordionItem[]
  image?: string
  title?: string
  subtitle?: string
  /** Shorter accordion rows, so a long list fits beside the panel */
  compact?: boolean
}

export default function WhyChooseUs({
  title,
  subtitle,
  compact = false,
  countryName = 'Kenya',
  backgroundColor = 'bg-white',
  image = '/images/ke/why-choose-us.jpg',
  accordionItems = [
    {
      title: 'Over 55 Years of Experience',
      description: 'SGA Security has been operating since 1969, making it one of the longest-serving private security companies in East Africa. Its long track record has helped build credibility with individuals, businesses, and government institutions.',
    },
    {
      title: 'Highly Trained Security Personnel',
      description: "The company has received recognition as Kenya's Most Professional and Well-Trained Security Company, highlighting its strong focus on continuous training, discipline, and professional standards for its security officers.",
    },
    {
      title: 'Comprehensive Security Solutions',
      description: 'SGA offers a wide range of services including manned guarding, alarm response, cash-in-transit, cash management, K-9 services, electronic tracking solutions, and home security services. This allows clients to obtain multiple security solutions from a single trusted provider.',
    },
    {
      title: 'International Standards and Certifications',
      description: 'The company is ISO 18788:2015 certified and is a member of the International Code of Conduct Association (ICoCA), demonstrating commitment to globally recognized security, accountability, and ethical standards.',
    },
    {
      title: 'Proven Reputation and Industry Recognition',
      description: "SGA has earned multiple awards and recognitions for professionalism, service delivery, responsible security practices, and customer satisfaction. These achievements reinforce public confidence in the company's ability to protect people and assets effectively.",
    },
  ],
}: WhyChooseUsProps) {
  const [openIndex, setOpenIndex] = useState(0)
  // Right-hand panel, so opening an item at the bottom of a long list can bring the logos into view
  const panelRef = useRef<HTMLDivElement>(null)
  const activeImage = accordionItems[openIndex]?.image ?? image
  const activeClients = accordionItems[openIndex]?.clients ?? []

  useEffect(() => {
    const openItem = (hashId: string, scrollDelay = 0) => {
      if (!hashId) return

      const matchingIndex = accordionItems.findIndex((item) => item.id === hashId)
      if (matchingIndex === -1) return

      setOpenIndex(matchingIndex)
      window.setTimeout(() => {
        document.getElementById(hashId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
      }, scrollDelay)
    }

    const openItemFromHash = () => {
      openItem(decodeURIComponent(window.location.hash.slice(1)))
    }

    const openItemFromSamePageLink = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return

      const link = target.closest<HTMLAnchorElement>('a[href*="#"]')
      if (!link) return

      const url = new URL(link.href, window.location.href)
      if (url.pathname !== window.location.pathname || !url.hash) return

      // Transition-aware links may update the fragment without firing a
      // native hashchange. Open directly, then scroll after the menu closes.
      openItem(decodeURIComponent(url.hash.slice(1)), 350)
    }

    openItemFromHash()
    window.addEventListener('hashchange', openItemFromHash)
    document.addEventListener('click', openItemFromSamePageLink)
    return () => {
      window.removeEventListener('hashchange', openItemFromHash)
      document.removeEventListener('click', openItemFromSamePageLink)
    }
  }, [accordionItems])

  return (
    <section id="why-choose-us" className={`flex items-center justify-center ${backgroundColor} relative ${compact ? 'pt-10 pb-16 md:pt-14 md:pb-24' : 'py-16 md:py-24'} overflow-x-hidden`}>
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
        className="mb-8 w-full"
      >
        {/* An empty title hides the heading, e.g. when the page already has one */}
        {title !== '' && (
          <div className="section-title-container w-full pb-1!">
            <h2 className="section-title text-2xl md:text-3xl lg:text-4xl font-bold text-primary-orange">
              {title ?? `Why ${countryName} trusts SGA Security`}
            </h2>
          </div>
        )}
        {subtitle && (
          <p className="text-sm font-normal md:text-2xl lg:text-base xl:text-xl text-dark-charcoal">
            {subtitle}
          </p>
        )}
      </motion.div>

        <div className="grid items-start gap-12 md:grid-cols-2 lg:gap-20">
          {/* Left Content - Title + Accordion */}
          <div className="flex flex-col justify-center items-start text-left">

            {/* Accordion */}
            <div className="space-y-1 flex-1 w-full mb-8">
              {accordionItems.map((item, index) => (
                <motion.div
                  key={index}
                  id={item.id}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`scroll-mt-32 rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer ${openIndex === index ? 'border border-dark-charcoal' : 'hover:bg-dark-charcoal/5'
                    }`}
                  whileHover={openIndex !== index ? { scale: 1.01 } : {}}
                >
                  <button
                    onClick={() => {
                      const opening = openIndex !== index
                      setOpenIndex(opening ? index : -1)
                      if (opening) {
                        // Let the panel update, then bring it into view
                        window.setTimeout(() => {
                          panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        }, 150)
                      }
                    }}
                    className={`w-full flex items-center justify-between px-4 ${compact ? 'py-1.5' : 'py-2'} text-left transition-colors group`}
                  >
                    <h3 className={`${compact ? 'text-lg md:text-xl lg:text-lg xl:text-xl' : 'text-xl md:text-3xl lg:text-xl xl:text-2xl'} font-medium capitalize transition-colors duration-300 ${openIndex === index ? 'text-primary-orange' : 'text-black group-hover:text-primary-orange'
                      }`} style={{ textTransform: 'capitalize' }}>
                      {item.title}
                    </h3>
                    <Icon
                      icon={openIndex === index ? 'mynaui:arrow-up-circle' : 'mynaui:arrow-down-circle'}
                      className={`${compact ? 'w-6 h-6 md:w-8 md:h-8' : 'w-7 h-7 md:w-10 md:h-10'} shrink-0 ml-4 ${openIndex === index ? 'text-primary-orange' : 'text-dark-charcoal'
                        }`}
                    />
                  </button>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      {item.description && (
                        <p className="px-6 pb-6 text-base md:text-lg lg:text-sm xl:text-base text-dark-charcoal leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Image - Right */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            ref={panelRef}
            className="scroll-mt-32 flex w-full flex-col justify-center"
          >
            {activeClients.length > 0 ? (
              <div className="h-[450px] w-full overflow-y-auto rounded-2xl bg-white p-4 md:h-auto md:max-h-[640px] md:p-6 lg:h-[640px]">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
                  {activeClients.map((client) => (
                    <div
                      key={client.name}
                      className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dark-charcoal/10 p-3 text-center transition-shadow duration-700 hover:shadow-xl hover:shadow-primary-orange/10"
                    >
                      {client.logo ? (
                        <img
                          src={`/images/clients/${client.logo}`}
                          alt={client.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-sm font-semibold leading-snug text-dark-charcoal">{client.name}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
            <div className="relative h-[450px] w-full overflow-hidden rounded-2xl md:h-[600px]">
              <AnimatePresence initial={false} mode="sync">
                <motion.div
                  key={activeImage}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeImage}
                    alt={accordionItems[openIndex]?.title ?? `Why choose SGA Security in ${countryName}`}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}

