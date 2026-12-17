'use client'

import Pagination from '@/components/ui/Pagination'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Icon } from '@iconify/react'
import { Link } from 'next-view-transitions'
import { useCVModal } from '@/contexts/CVModalContext'
import Button from '@/components/ui/Button'
import type { JobListing } from '@/features/careers/loadJobCards'

export type JobItem = JobListing

interface JobCardsProps {
  jobs: JobItem[]
  /** Set on a country's careers page: the jobs are already limited to that country, so the country buttons are hidden */
  lockedCountry?: string
  /** Where the job detail pages live, e.g. "/careers" or "/ke/careers" */
  basePath?: string
}

const ITEMS_PER_PAGE = 6

export default function JobCards({ jobs, lockedCountry, basePath = '/careers' }: JobCardsProps) {
  const { openModal } = useCVModal()
  const [activeFilter, setActiveFilter] = useState('ALL COUNTRIES')
  const [selectedDepartment, setSelectedDepartment] = useState('ALL DEPARTMENTS')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const uniqueDepartments = ['ALL DEPARTMENTS', ...Array.from(new Set(jobs.map(item => item.department))).sort()]

  const filteredItems = (() => {
    let filtered = jobs

    // Filter by country
    if (activeFilter !== 'ALL COUNTRIES') {
      filtered = filtered.filter(item => {
        return item.country.toUpperCase() === activeFilter
      })
    }

    // Filter by department
    if (selectedDepartment !== 'ALL DEPARTMENTS') {
      filtered = filtered.filter(item => {
        return item.department === selectedDepartment
      })
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.jobtype.toLowerCase().includes(query)
      )
    }

    return filtered
  })()

  // Calculate pagination
  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const paginatedItems = filteredItems.slice(startIndex, endIndex)

  // Reset to page 1 when filter or search changes
  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter)
    setCurrentPage(1)
  }

  const handleDepartmentChange = (department: string) => {
    setSelectedDepartment(department)
    setCurrentPage(1)
  }

  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    setCurrentPage(1)
  }

  const goToPage = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }


  return (
    <section id="careers-jobs" className="bg-white py-16 sm:py-20">
      <div className="w-full mx-auto container-fluid">
        <div className="mb-10">
          <div className="section-title-container w-full pb-1!">
            <h2 className="section-title text-2xl md:text-3xl lg:text-4xl font-bold text-primary-orange">
              Open Positions
            </h2>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          {/* Search and Filter Section */}
          <div className="mb-8">
            {/* Country, department and search filters */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              {/* Filter Buttons */}
              {!lockedCountry && <div className="flex flex-wrap gap-2 lg:pb-px">
                {['ALL COUNTRIES', 'KENYA', 'TANZANIA', 'UGANDA'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => handleFilterChange(filter)}
                    className={`px-4 py-2 rounded-full border border-primary-orange text-xs font-semibold uppercase transition-colors ${activeFilter === filter
                      ? 'bg-primary-orange border-primary-orange text-white'
                      : 'text-primary-orange hover:bg-primary-orange hover:border-primary-orange hover:text-white'
                      }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>}

              <div className="flex flex-col sm:flex-row sm:items-end gap-4 w-full lg:w-auto">
                {/* Department Dropdown */}
                <div className="relative w-full sm:w-64">
                  <div className="relative">
                    <select
                      aria-label="Filter jobs by department"
                      value={selectedDepartment}
                      onChange={(e) => handleDepartmentChange(e.target.value)}
                      className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-full text-sm focus:outline-hidden focus:border-primary-orange appearance-none bg-white text-dark-charcoal cursor-pointer"
                    >
                      {uniqueDepartments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                    <Icon
                      icon="mdi:chevron-down"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
                    />
                  </div>
                </div>

                {/* Search Input */}
                <div className="relative w-full sm:w-72">
                  <div className="relative">
                    <input
                      id="career-search"
                      aria-label="Search open positions"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      placeholder="e.g. Security Guard, Driver, etc..."
                      className="pl-10 pr-9 py-2 border border-gray-300 rounded-full text-sm focus:outline-hidden focus:border-primary-orange w-full"
                    />
                    <Icon
                      icon="mdi:magnify"
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => handleSearchChange('')}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary-orange"
                        aria-label="Clear job search"
                      >
                        <Icon icon="mdi:close" className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Search Results Count */}
          {searchQuery && (
            <div className="mb-4 text-sm text-gray-600">
              Found {filteredItems.length} result{filteredItems.length !== 1 ? 's' : ''} for "{searchQuery}"
              {totalPages > 1 && ` (Page ${currentPage} of ${totalPages})`}
            </div>
          )}

          {/* No Results Message */}
          {filteredItems.length === 0 && (
            <div className="text-center py-12">
              <Icon icon="mdi:file-search-outline" className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg mb-2">
                {jobs.length === 0 ? 'No open positions at the moment' : 'No results found'}
              </p>
              <p className="text-gray-500 text-sm">
                {jobs.length === 0 ? 'Please check back soon for new opportunities.' : 'Try adjusting your search or filter criteria'}
              </p>
              {jobs.length === 0 && (
                <button
                  type="button"
                  onClick={openModal}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary-orange px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-orange/20 transition-transform duration-150 active:scale-[0.98]"
                >
                  <Icon icon="mdi:file-send-outline" className="h-5 w-5" />
                  Send us your CV
                </button>
              )}
            </div>
          )}
        </motion.div>

        {/* Blog Cards Grid */}
        {paginatedItems.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedItems.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="relative bg-white text-dark-charcoal border border-gray-200 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow flex flex-col cursor-pointer"
              >

                <div className="p-6 flex flex-col flex-1">
                  {/* Location Badge */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs uppercase bg-primary-orange text-white rounded-full px-3 py-1 flex items-center gap-1">
                      <Icon icon="mdi:map-marker" className="w-4 h-4" />
                      {item.location}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold mb-3">
                    {/* Stretched link: the whole card opens the job's detail page */}
                    <Link
                      href={`${basePath}/${item.slug}`}
                      className="after:absolute after:inset-0 after:content-[''] hover:text-primary-orange transition-colors"
                    >
                      {item.title}
                    </Link>
                  </h3>

                  {/* Summary */}
                  <p className="text-sm leading-relaxed mb-4 text-gray-700 line-clamp-2">
                    {item.summary}
                  </p>

                  {/* Job type */}
                  <p className="text-xs text-gray-600 leading-relaxed mb-2">
                    {item.jobtype}
                  </p>

                  {/* Deadline */}
                  {item.deadlineLabel && (
                    <p className="text-xs font-semibold text-primary-orange mb-4">
                      Apply by {item.deadlineLabel}
                    </p>
                  )}

                  {/* View Details: the detail page carries the Apply action */}
                  <div className='flex mt-auto'>
                    <Button href={`${basePath}/${item.slug}`} variant="light" size="small" className="relative z-10">
                      View details
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {filteredItems.length > ITEMS_PER_PAGE && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12"
          >
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={goToPage}
              start={startIndex + 1}
              end={Math.min(endIndex, filteredItems.length)}
              total={filteredItems.length}
              itemLabel="results"
            />
          </motion.div>
        )}
      </div>
    </section>
  )
}

