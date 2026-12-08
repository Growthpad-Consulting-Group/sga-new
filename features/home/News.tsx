'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Icon } from '@iconify/react'
import { useCarousel } from '@/components/ui/Carousel'
import NewsCard, { getNewsCardKey } from '@/features/news/NewsCard'

interface NewsItem {
  category: string
  title: string
  summary: string
  image: string
  country: string
  date: string
}

interface NewsProps {
  hideCountryDropdown?: boolean
  backgroundColor?: string
  country?: string
  customSubtext?: string
  initialNewsItems?: any[]
}

const newsItems: NewsItem[] = [
  // Kenya Items
  {
    category: 'Advisory Report',
    title: 'SGA Security Kenya: 2025 Security Outlook',
    summary: 'SGA Security releases its comprehensive annual report on the evolving security landscape in Kenya, highlighting key trends and safety protocols for businesses.',
    image: '/images/misc/blog-placeholder',
    country: 'Kenya',
    date: 'May 8, 2025',
  },
  {
    category: 'Blog',
    title: 'SGA Nairobi Headquarters Expansion',
    summary: 'SGA Security announces the expansion of its Nairobi headquarters to better serve our growing client base in the region.',
    image: '/images/misc/blog-placeholder',
    country: 'Kenya',
    date: 'June 12, 2025',
  },
  {
    category: 'Media',
    title: 'SGA Wins Top Security Provider Award 2025',
    summary: 'SGA Kenya has been recognized as the leading security solutions provider at the Annual Security Excellence Awards.',
    image: '/images/misc/blog-placeholder',
    country: 'Kenya',
    date: 'July 5, 2025',
  },
  {
    category: 'Advisory Report',
    title: 'SGA Cyber Protection for Kenyan Banks',
    summary: 'How SGA Security is partnering with major Kenyan banks to provide integrated physical and digital security solutions.',
    image: '/images/misc/blog-placeholder',
    country: 'Kenya',
    date: 'August 20, 2025',
  },


  // Tanzania Items
  {
    category: 'Blog',
    title: 'SGA Tanzania Launches Community Safety Initiative',
    summary: 'SGA Tanzania partners with local authorities in Arusha to launch a new community policing and safety awareness program.',
    image: '/images/misc/blog-placeholder',
    country: 'Tanzania',
    date: 'May 12, 2025',
  },
  {
    category: 'Advisory Report',
    title: 'SGA Port Security Protocols in Dar es Salaam',
    summary: 'New SGA protocols implemented for securing logistics and cargo at the Dar es Salaam port. Full advisory for logistics partners.',
    image: '/images/misc/blog-placeholder',
    country: 'Tanzania',
    date: 'June 25, 2025',
  },
  {
    category: 'Media',
    title: 'SGA Tanzania Training Academy Graduates 500 Guards',
    summary: 'Feature story on our advanced training academy in Tanzania setting new standards for professional security guards.',
    image: '/images/misc/blog-placeholder',
    country: 'Tanzania',
    date: 'July 18, 2025',
  },
  {
    category: 'Blog',
    title: 'SGA Smart Safe Technology for Retail',
    summary: 'How SGA Tanzania is revolutionizing cash-in-transit services with smart safe technology for retail businesses.',
    image: '/images/misc/blog-placeholder',
    country: 'Tanzania',
    date: 'August 10, 2025',
  },

  // Uganda Items
  {
    category: 'Media',
    title: 'SGA Uganda Annual Security Conference',
    summary: 'SGA Security hosts key stakeholders at the annual security conference in Kampala to discuss integrated security systems.',
    image: '/images/misc/blog-placeholder',
    country: 'Uganda',
    date: 'May 15, 2025',
  },
  {
    category: 'Advisory Report',
    title: 'SGA Security in Uganda\'s Oil & Gas Sector',
    summary: 'SGA releases specialized risk assessment and security strategies for the growing energy sector in Western Uganda.',
    image: '/images/misc/blog-placeholder',
    country: 'Uganda',
    date: 'June 30, 2025',
  },
  {
    category: 'Blog',
    title: 'SGA Emergency Response in Kampala',
    summary: 'Our response teams are now assisting with traffic management during peak hours to ensure rapid response times in Kampala.',
    image: '/images/misc/blog-placeholder',
    country: 'Uganda',
    date: 'July 22, 2025',
  },
  {
    category: 'Media',
    title: 'Women in Security: Leadership at SGA Uganda',
    summary: 'Celebrating the women leaders at SGA Uganda who are driving change and excellence in the security industry.',
    image: '/images/misc/blog-placeholder',
    country: 'Uganda',
    date: 'August 5, 2025',
  },
]

export default function News({ hideCountryDropdown = false, backgroundColor = 'bg-white', country, customSubtext, initialNewsItems }: NewsProps) {
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [selectedCountry, setSelectedCountry] = useState(country || 'All Country')
  const [searchQuery, setSearchQuery] = useState('')

  const allNewsItems = initialNewsItems || newsItems

  const filteredItems = allNewsItems.filter(item => {
    // If a specific country prop is passed, only show news for that country
    const itemCountryMatchesProp = country ? item.country === country : true

    const category = item.category || 'Blog'
    const matchesFilter = activeFilter === 'ALL' || category.toUpperCase() === activeFilter
    const matchesCountry = selectedCountry === 'All Country' || item.country === selectedCountry
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesFilter && matchesCountry && matchesSearch && itemCountryMatchesProp
  })

  // Tablets show 4 cards (2 x 2) so the rows fill evenly; phones and desktop show 3
  const [perPage, setPerPage] = useState(3)
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth
      setPerPage(width >= 768 && width < 1024 ? 4 : 3)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // For group homepage (no country prop), ensure we show one from each country
  let displayItems = filteredItems
  if (!country && selectedCountry === 'All Country' && activeFilter === 'ALL' && !searchQuery) {
    // Get newest article from each country
    const sorted = [...allNewsItems].sort((a, b) => new Date(b.date || b.publishedAt).getTime() - new Date(a.date || a.publishedAt).getTime())
    const kenyaArticle = sorted.find(item => item.country === 'Kenya')
    const tanzaniaArticle = sorted.find(item => item.country === 'Tanzania')
    const ugandaArticle = sorted.find(item => item.country === 'Uganda')
    const countryArticles = [kenyaArticle, tanzaniaArticle, ugandaArticle].filter(Boolean)

    // Tablet: add the next newest article so the 2 x 2 grid is full
    const nextArticle = sorted.find(item => !countryArticles.includes(item))
    displayItems = perPage === 4 && nextArticle ? [...countryArticles, nextArticle] : countryArticles
  }

  const carousel = useCarousel(displayItems.length, perPage)

  // Reset to first page when filters change
  const handleFilterChange = (newFilter: string) => {
    setActiveFilter(newFilter)
    carousel.goToPage(1)
  }

  const handleCountryChange = (newCountry: string) => {
    setSelectedCountry(newCountry)
    carousel.goToPage(1)
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
    carousel.goToPage(1)
  }

  return (
    <section id="news" className={`flex items-center justify-center relative pt-16 md:pt-24 py-4 overflow-x-hidden ${backgroundColor}`}>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="container-fluid mx-auto"
      >
        <div className="mb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-4 flex flex-col items-start text-left"
          >
            <p className="text-sm xl:text-base font-medium text-dark-charcoal uppercase tracking-wider">
              news & insights
            </p>
            <div className="section-title-container w-full flex items-end justify-between">
              <h3 className="section-title text-2xl md:text-3xl lg:text-4xl text-primary-orange capitalize">
                Stay informed, stay secure
              </h3>
            </div>
            <p className="text-sm font-normal md:text-2xl lg:text-base xl:text-2xl text-dark-charcoal pb-4">
              {customSubtext || `Get the latest news, safety tips, and updates from SGA ${country || 'Security'}.`}
            </p>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pt-4 w-full">
              <div className="flex overflow-x-auto sm:flex-wrap gap-2 w-full max-w-[100vw] sm:max-w-none pb-2 sm:pb-0 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                {['ALL', 'ADVISORY REPORT', 'BLOG', 'MEDIA']
                  .filter((filter) => filter === 'ALL' || allNewsItems.some(item =>
                    (item.category || '').toUpperCase() === filter &&
                    (selectedCountry === 'All Country' || item.country === selectedCountry) &&
                    (country ? item.country === country : true)
                  ))
                  .map((filter) => {
                  const count = allNewsItems.filter(item => {
                    const matchesCategory = filter === 'ALL' || (item.category || '').toUpperCase() === filter
                    const matchesCountry = selectedCountry === 'All Country' || item.country === selectedCountry
                    const matchesProp = country ? item.country === country : true
                    return matchesCategory && matchesCountry && matchesProp
                  }).length;

                  return (
                    <button
                      key={filter}
                      onClick={() => handleFilterChange(filter)}
                      className={`shrink-0 whitespace-nowrap px-3 py-1.5 xl:px-5 xl:py-2.5 rounded-full border transition-colors flex items-center gap-1 text-[11px] xl:text-sm font-medium uppercase ${activeFilter === filter
                        ? 'bg-primary-orange text-white border-primary-orange'
                        : 'border-dark-charcoal text-dark-charcoal hover:border-primary-orange hover:text-primary-orange'
                        }`}
                    >
                      {filter}
                      <sup className="text-[10px] opacity-70">({count})</sup>
                    </button>
                  );
                })}
              </div>

              {/* Right side - Country Dropdown + Search */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-row items-start lg:items-center gap-4 w-full lg:w-auto lg:ml-auto mt-2 lg:mt-0">
                {/* Country Dropdown - Hidden on country-specific pages */}
                {!hideCountryDropdown && (
                  <div className="relative w-full lg:w-48">
                    <select
                      value={selectedCountry}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      className="appearance-none w-full pl-4 pr-10 py-2 border border-dark-charcoal rounded-full text-xs xl:text-sm focus:outline-hidden focus:border-primary-orange bg-white text-dark-charcoal cursor-pointer"
                    >
                      <option value="All Country">All Country</option>
                      <option value="Kenya">Kenya</option>
                      <option value="Tanzania">Tanzania</option>
                      <option value="Uganda">Uganda</option>
                    </select>
                    <Icon
                      icon="mdi:chevron-down"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-charcoal pointer-events-none"
                    />
                  </div>
                )}

                {/* Search Input */}
                <div className={`relative w-full lg:w-auto ${hideCountryDropdown ? 'md:col-span-2' : ''}`}>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="SEARCH..."
                    className="pl-4 pr-10 py-2 border border-dark-charcoal rounded-full text-xs xl:text-sm focus:outline-hidden focus:border-primary-orange w-full lg:w-64 text-dark-charcoal placeholder:text-dark-charcoal/50"
                  />
                  <Icon
                    icon="lucide:search"
                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${hideCountryDropdown ? 'text-dark-charcoal' : 'text-primary-orange'}`}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
          {carousel.currentItems(displayItems).map((item, index) => (
            <NewsCard key={getNewsCardKey(item, index)} item={item} index={index} />
          ))}
        </div>
      </motion.div>
    </section>
  )
}

