'use client'

import { Link } from 'next-view-transitions'
import { Icon } from '@iconify/react'
import { motion } from 'framer-motion'
import Button from '@/components/ui/Button'
import { useEffect, useState } from 'react'

interface SitemapSection {
  title: string
  links: { href: string; label: string }[]
}

export default function SitemapPage(): React.JSX.Element {
  const [sitemapSections, setSitemapSections] = useState<SitemapSection[]>([])

  useEffect(() => {
    // Fetch sitemap data from API route
    fetch('/api/sitemap-data')
      .then(res => res.json())
      .then(data => setSitemapSections(data))
      .catch(err => console.error('Failed to load sitemap:', err))
  }, [])

  if (sitemapSections.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Icon icon="mdi:loading" className="w-12 h-12 text-primary-orange animate-spin mx-auto mb-4" />
          <p className="text-dark-charcoal">Loading site map...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-primary-orange text-white py-16 md:py-24 mt-16 sm:mt-24">
        <div className="container-fluid">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-left space-y-4"
          >
            <div className="flex items-center gap-3 mb-4">
              <Icon icon="mdi:sitemap" className="w-12 h-12" />
              <h1 className="text-xl md:text-2xl lg:text-4xl font-bold">Site Map</h1>
            </div>
            <p className="text-xl text-white/90 max-w-3xl">
              Navigate through all pages of SGA Security Group website. Find information about our security services across Kenya, Tanzania, and Uganda.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Sitemap Content */}
      <section className="py-16 md:py-20">
        <div className="container-fluid">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
            {sitemapSections.map((section, index) => (
              <div key={index} className="space-y-4">
                <h2 className="text-2xl font-bold text-primary-orange border-b-2 border-primary-orange pb-2">
                  {section.title}
                </h2>
                <ul className="space-y-2">
                  {section.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <Link
                        href={link.href}
                        className="flex items-center gap-2 text-dark-charcoal hover:text-primary-orange transition-colors group"
                      >
                        <Icon 
                          icon="mdi:chevron-right" 
                          className="w-5 h-5 text-primary-orange opacity-0 group-hover:opacity-100 transition-opacity" 
                        />
                        <span className="group-hover:translate-x-1 transition-transform">
                          {link.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Quick Contact Section: same orange banner as the rest of the site */}
          <div className="w-full mt-16 p-6 md:p-8 rounded-2xl bg-primary-orange flex flex-col lg:flex-row items-center justify-between gap-5 shadow-xl shadow-primary-orange/20">
            <div className="text-center lg:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-white mb-1">Need Help Finding Something?</h3>
              <p className="text-white text-sm md:text-base font-medium">
                Can't find what you're looking for? Our team is here to help you navigate our services.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button href="/contact" variant="white" size="small" arrow={false}>
                Contact Us
              </Button>
              <Button href="/careers" variant="white" size="small" arrow={false}>
                View Careers
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
