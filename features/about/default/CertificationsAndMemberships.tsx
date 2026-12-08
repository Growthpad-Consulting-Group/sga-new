'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import DocumentPreviewModal from '@/features/about/default/DocumentPreviewModal'

type Category = 'ALL' | 'CERTIFICATION' | 'MEMBERSHIP' | 'LICENSE'
type Country = 'All Country' | 'Kenya' | 'Tanzania' | 'Uganda'

interface DocumentItem {
    title: string
    category: Exclude<Category, 'ALL'>
    /** Display label, e.g. "Kenya • Uganda" */
    country: string
    /** Every country the document covers */
    countries: Exclude<Country, 'All Country'>[]
    link: string
    year?: string
    summary?: string
    coverImageUrl?: string | null
    previewRotation?: 0 | 90
}

interface CertificationsAndMembershipsProps {
    documents: DocumentItem[]
}

const LIST_PREVIEW_COUNT = 6

// Cards per page = cards in one row, so each page is a single horizontal row
const getCardsPerRow = () => {
    if (window.matchMedia('(min-width: 1280px)').matches) return 4
    if (window.matchMedia('(min-width: 1024px)').matches) return 4
    if (window.matchMedia('(min-width: 640px)').matches) return 2
    return 1
}

// Country names in brackets are not needed in titles, e.g. "KSIA 2023 (Kenya)"
const displayTitle = (title: string) => title.replace(/\s*\((Kenya|Tanzania|Uganda)\)\s*$/i, '')

// ICoCA is one accreditation shared by all three countries
const isIcoca = (title: string) => /icoca/i.test(title)
const ICOCA_COUNTRIES = 'Kenya • Tanzania • Uganda'

const getCategoryIcon = (category: string) => {
    switch (category) {
        case 'CERTIFICATION': return 'solar:medal-ribbon-broken'
        case 'MEMBERSHIP': return 'solar:users-group-rounded-broken'
        case 'LICENSE': return 'solar:document-text-broken'
        default: return 'solar:document-broken'
    }
}

// Page numbers to show: first, last, and the current page with one neighbour on each side. Gaps become '…'
const pageWindow = (current: number, total: number): (number | '…')[] => {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
    const pages = [...new Set([1, total, current - 1, current, current + 1])]
        .filter((p) => p >= 1 && p <= total)
        .sort((a, b) => a - b)
    const out: (number | '…')[] = []
    pages.forEach((p, i) => {
        if (i > 0 && p - pages[i - 1] > 1) out.push('…')
        out.push(p)
    })
    return out
}

export default function CertificationsAndMemberships({ documents }: CertificationsAndMembershipsProps) {
    const [activeCategory, setActiveCategory] = useState<Category>('ALL')
    const [selectedCountry, setSelectedCountry] = useState<Country>('All Country')
    const [searchQuery, setSearchQuery] = useState('')
    const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null)
    const [showAllList, setShowAllList] = useState(false)
    const [itemsPerPage, setItemsPerPage] = useState(1)

    useEffect(() => {
        const applyPageSize = () => {
            setItemsPerPage(getCardsPerRow())
            setCurrentPage(1)
        }
        applyPageSize()
        window.addEventListener('resize', applyPageSize)
        return () => window.removeEventListener('resize', applyPageSize)
    }, [])
    const [currentPage, setCurrentPage] = useState(1)
    const sectionRef = useRef<HTMLElement>(null)

    // Remove exact repeats (same title and country), and list ICoCA once
    const seenKeys = new Set<string>()
    const uniqueDocuments = documents.filter((doc) => {
        const key = isIcoca(doc.title) ? 'ICOCA' : `${doc.country}|${doc.title.toLowerCase()}`
        if (seenKeys.has(key)) return false
        seenKeys.add(key)
        return true
    })

    const prioritizedDocuments = [...uniqueDocuments].sort((a, b) => {
        const aIsIso18788 = a.title.includes('18788')
        const bIsIso18788 = b.title.includes('18788')

        if (aIsIso18788 === bIsIso18788) return 0
        return aIsIso18788 ? -1 : 1
    })

    const filteredDocuments = prioritizedDocuments.filter((doc) => {
        const matchCategory = activeCategory === 'ALL' || doc.category === activeCategory
        const matchCountry = selectedCountry === 'All Country' || doc.countries.includes(selectedCountry as Exclude<Country, 'All Country'>) || isIcoca(doc.title)
        const matchSearch = !searchQuery ||
            doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.category.toLowerCase().includes(searchQuery.toLowerCase())
        return matchCategory && matchCountry && matchSearch
    })

    // Documents with a summary are shown as cards; the rest as a compact list.
    const cardDocuments = filteredDocuments.filter((doc) => doc.summary)
    const listDocuments = filteredDocuments.filter((doc) => !doc.summary)
    const visibleListDocuments = showAllList ? listDocuments : listDocuments.slice(0, LIST_PREVIEW_COUNT)

    const totalPages = Math.ceil(cardDocuments.length / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const pagedCardDocuments = cardDocuments.slice(startIndex, startIndex + itemsPerPage)

    // Preview navigation follows only what is on screen: the current card page, then the visible list rows.
    const displayedDocuments = [...pagedCardDocuments, ...visibleListDocuments]

    // If the document set shrinks past the current page, move back to the last page.
    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages)
    }, [currentPage, totalPages])

    const goToPage = (page: number) => {
        setCurrentPage(page)
        if (sectionRef.current) {
            sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    }

    const countryLabel = (doc: DocumentItem) => (isIcoca(doc.title) ? ICOCA_COUNTRIES : doc.country)

    const previewDocumentIndex = previewDoc
        ? displayedDocuments.findIndex((doc) => doc.link === previewDoc.link && doc.country === previewDoc.country)
        : -1

    const showAdjacentDocument = (direction: -1 | 1) => {
        if (previewDocumentIndex < 0 || displayedDocuments.length < 2) return

        const nextIndex = (previewDocumentIndex + direction + displayedDocuments.length) % displayedDocuments.length
        setPreviewDoc(displayedDocuments[nextIndex])
    }

    return (
        <section ref={sectionRef} id="certifications-memberships" className="bg-white py-20 md:py-20 min-h-[85vh] relative">
            <div className="container-fluid mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    {/* Header */}
                    <div className="mb-10">
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary-orange mb-4">
                            Certificates, Licenses, and Recognition
                        </h2>
                        {/* <p className="text-dark-charcoal/70 text-lg max-w-2xl">
                            Certificates, licences, and memberships representing the highest standards for security companies globally.
                        </p> */}
                    </div>

                    {/* Filters — matching news/reports style */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
                        {/* Search */}
                        <div className="relative col-span-2 w-full md:col-span-1">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }}
                                placeholder="Search certifications..."
                                className="w-full pl-12 pr-4 py-2 border border-dark-charcoal rounded-full text-sm focus:outline-hidden focus:border-primary-orange text-dark-charcoal placeholder:text-dark-charcoal/50"
                            />
                            <Icon
                                icon="lucide:search"
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-charcoal"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => { setSearchQuery(''); setCurrentPage(1) }}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-orange"
                                >
                                    <Icon icon="mdi:close" className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {/* Category Dropdown */}
                        <div className="relative w-full">
                            <select
                                value={activeCategory}
                                onChange={(e) => { setActiveCategory(e.target.value as Category); setCurrentPage(1) }}
                                className="appearance-none w-full px-4 md:px-6 py-2 border border-dark-charcoal rounded-full text-sm focus:outline-hidden focus:border-primary-orange bg-white text-dark-charcoal cursor-pointer font-medium"
                            >
                                <option value="ALL">All Types</option>
                                <option value="CERTIFICATION">Certifications</option>
                                <option value="MEMBERSHIP">Memberships</option>
                                <option value="LICENSE">Licences</option>
                            </select>
                            <Icon icon="mdi:chevron-down" className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-charcoal pointer-events-none" />
                        </div>

                        {/* Country Dropdown */}
                        <div className="relative w-full">
                            <select
                                value={selectedCountry}
                                onChange={(e) => { setSelectedCountry(e.target.value as Country); setCurrentPage(1) }}
                                className="appearance-none w-full px-4 md:px-6 py-2 border border-dark-charcoal rounded-full text-sm focus:outline-hidden focus:border-primary-orange bg-white text-dark-charcoal cursor-pointer font-medium"
                            >
                                <option value="All Country">All Countries</option>
                                <option value="Kenya">Kenya</option>
                                <option value="Tanzania">Tanzania</option>
                                <option value="Uganda">Uganda</option>
                            </select>
                            <Icon icon="mdi:chevron-down" className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-charcoal pointer-events-none" />
                        </div>
                    </div>

                    {/* Results count */}
                    {(searchQuery || activeCategory !== 'ALL' || selectedCountry !== 'All Country') && (
                        <div className="mb-6 text-sm text-dark-charcoal/60">
                            Found {filteredDocuments.length} result{filteredDocuments.length !== 1 ? 's' : ''}
                        </div>
                    )}

                    {/* No results */}
                    {filteredDocuments.length === 0 && (
                        <div className="text-center py-20">
                            <Icon icon="mdi:file-search-outline" className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-dark-charcoal text-lg mb-1 font-medium">No results found</p>
                            <p className="text-dark-charcoal/50 text-sm">Try adjusting your search or filter criteria</p>
                        </div>
                    )}
                </motion.div>

                {/* Cards: documents with a summary */}
                {cardDocuments.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <AnimatePresence mode="popLayout">
                            {pagedCardDocuments.map((doc, index) => (
                                <motion.div
                                    layout
                                    key={`${doc.country}-${doc.title}`}
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 20 }}
                                    transition={{ duration: 0.4, delay: index * 0.04 }}
                                    onClick={() => setPreviewDoc(doc)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') setPreviewDoc(doc)
                                    }}
                                    className="flex flex-col bg-white border border-gray-50 rounded-2xl overflow-hidden shadow-md shadow-gray-400/10 hover:shadow-xl hover:shadow-primary-orange/20 transition-shadow cursor-pointer"
                                >
                                    {/* Cover Image */}
                                    <div className="relative w-full aspect-[16/10] bg-gray-100">
                                        {doc.coverImageUrl ? (
                                            <Image
                                                src={doc.coverImageUrl}
                                                alt={doc.title}
                                                fill
                                                sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-light-grey">
                                                <Icon icon={getCategoryIcon(doc.category)} className="w-16 h-16 text-dark-charcoal/20" />
                                            </div>
                                        )}
                                        {/* PDF Badge */}
                                        <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-dark-charcoal/80 text-white text-[10px] font-bold px-2 py-1 rounded-full">
                                            <Icon icon="mdi:file-pdf-box" className="w-3 h-3" />
                                            PDF
                                        </div>
                                    </div>

                                    <div className="flex flex-col flex-1 p-6">
                                        {doc.year && (
                                            <span className="text-sm font-bold text-primary-orange mb-2">{doc.year}</span>
                                        )}

                                        {/* Title */}
                                        <h3 className="text-lg font-bold text-dark-charcoal mb-2 leading-tight">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setPreviewDoc(doc)
                                                }}
                                                className="text-left hover:text-primary-orange transition-colors"
                                            >
                                                {displayTitle(doc.title)}
                                            </button>
                                        </h3>

                                        {/* Tags */}
                                        <div className="flex flex-wrap items-center gap-2 mb-4">
                                            <span className="flex items-center gap-1 text-xs font-medium text-dark-charcoal/60 uppercase tracking-wide">
                                                <Icon icon="solar:map-point-broken" className="w-3.5 h-3.5" />
                                                {countryLabel(doc)}
                                            </span>
                                            <span className="text-dark-charcoal/30">•</span>
                                            <span className="text-xs font-medium text-dark-charcoal/60 uppercase tracking-wide">
                                                {doc.category.charAt(0) + doc.category.slice(1).toLowerCase()}
                                            </span>
                                        </div>

                                        {/* View document / Download */}
                                        <div className="mt-auto flex items-center justify-between gap-4">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setPreviewDoc(doc)
                                                }}
                                                className="flex items-center gap-2 text-primary-orange font-bold hover:gap-3 transition-all"
                                            >
                                                View document
                                                <Icon icon="mdi:arrow-right" className="w-5 h-5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setPreviewDoc(doc)
                                                }}
                                                aria-label={`Open ${displayTitle(doc.title)}`}
                                                className="shrink-0 flex items-center justify-center w-9 h-9 rounded-full text-dark-charcoal/60 hover:text-primary-orange hover:bg-primary-orange/10 transition-colors"
                                            >
                                                <Icon icon="solar:eye-broken" className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {/* Pagination for cards */}
                {totalPages > 1 && (
                    <div className="flex flex-col items-center justify-center gap-4 mt-12">
                        <div className="flex max-w-full flex-wrap items-center justify-center gap-2">
                            <button
                                onClick={() => goToPage(currentPage - 1)}
                                disabled={currentPage === 1}
                                className={`px-3 py-1.5 xl:px-4 xl:py-2 rounded-full border transition-colors flex items-center gap-2 text-xs xl:text-sm font-medium uppercase ${currentPage === 1
                                    ? 'opacity-50 cursor-not-allowed text-gray-400 border-gray-300'
                                    : 'border-dark-charcoal text-dark-charcoal hover:border-primary-orange hover:text-primary-orange'
                                    }`}
                            >
                                <Icon icon="mdi:chevron-left" className="w-5 h-5" />
                                Previous
                            </button>

                            <span className="text-sm font-medium text-dark-charcoal sm:hidden">
                                Page {currentPage} of {totalPages}
                            </span>

                            <div className="hidden max-w-full flex-wrap items-center justify-center gap-2 sm:flex">
                                {pageWindow(currentPage, totalPages).map((item, i) =>
                                    item === '…' ? (
                                        <span key={`gap-${i}`} className="px-1 text-dark-charcoal/60">…</span>
                                    ) : (
                                        <button
                                            key={item}
                                            onClick={() => goToPage(item)}
                                            className={`w-8 h-8 xl:w-10 xl:h-10 rounded-full border text-xs xl:text-sm font-medium transition-colors ${currentPage === item
                                                ? 'bg-primary-orange text-white border-primary-orange'
                                                : 'border-dark-charcoal text-dark-charcoal hover:border-primary-orange hover:text-primary-orange'
                                                }`}
                                        >
                                            {item}
                                        </button>
                                    )
                                )}
                            </div>

                            <button
                                onClick={() => goToPage(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className={`px-3 py-1.5 xl:px-4 xl:py-2 rounded-full border transition-colors flex items-center gap-2 text-xs xl:text-sm font-medium uppercase ${currentPage === totalPages
                                    ? 'opacity-50 cursor-not-allowed text-gray-400 border-gray-300'
                                    : 'border-dark-charcoal text-dark-charcoal hover:border-primary-orange hover:text-primary-orange'
                                    }`}
                            >
                                Next
                                <Icon icon="mdi:chevron-right" className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-sm text-gray-600">
                            Showing {startIndex + 1}–{Math.min(startIndex + itemsPerPage, cardDocuments.length)} of {cardDocuments.length} certifications
                        </p>
                    </div>
                )}

                {/* List: documents without a summary */}
                {listDocuments.length > 0 && (
                    <>
                    <ul className={`${cardDocuments.length > 0 ? 'mt-12' : ''} grid md:grid-cols-2 md:gap-x-12 border-t border-gray-200`}>
                        {visibleListDocuments.map((doc) => (
                            <li
                                key={`${doc.country}-${doc.title}`}
                                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 border-b border-gray-200"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <Icon icon={getCategoryIcon(doc.category)} className="w-5 h-5 shrink-0 text-dark-charcoal/40" />
                                    <button
                                        type="button"
                                        onClick={() => setPreviewDoc(doc)}
                                        className="font-bold text-dark-charcoal text-left hover:text-primary-orange transition-colors"
                                    >
                                        {displayTitle(doc.title)}
                                    </button>
                                    <span className="text-xs font-medium text-dark-charcoal/60 uppercase tracking-wide">
                                        {countryLabel(doc)} • {doc.category.charAt(0) + doc.category.slice(1).toLowerCase()}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => setPreviewDoc(doc)}
                                        className="flex items-center gap-2 text-primary-orange font-bold hover:gap-3 transition-all"
                                    >
                                        View document
                                        <Icon icon="mdi:arrow-right" className="w-5 h-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewDoc(doc)}
                                        aria-label={`Open ${displayTitle(doc.title)}`}
                                        className="shrink-0 flex items-center justify-center w-9 h-9 rounded-full text-dark-charcoal/60 hover:text-primary-orange hover:bg-primary-orange/10 transition-colors"
                                    >
                                        <Icon icon="solar:eye-broken" className="w-5 h-5" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                    {listDocuments.length > LIST_PREVIEW_COUNT && (
                        <div className="flex justify-center mt-8">
                            <button
                                onClick={() => setShowAllList((prev) => !prev)}
                                className="px-5 py-2 rounded-full border border-dark-charcoal text-dark-charcoal hover:border-primary-orange hover:text-primary-orange text-xs xl:text-sm font-medium uppercase transition-colors"
                            >
                                {showAllList ? 'Show fewer' : `Show all ${listDocuments.length}`}
                            </button>
                        </div>
                    )}
                    </>
                )}

                <DocumentPreviewModal
                    isOpen={previewDoc !== null}
                    onClose={() => setPreviewDoc(null)}
                    title={previewDoc ? displayTitle(previewDoc.title) : ''}
                    fileUrl={previewDoc?.link ?? ''}
                    rotation={previewDoc?.previewRotation ?? 0}
                    onPreviousDocument={() => showAdjacentDocument(-1)}
                    onNextDocument={() => showAdjacentDocument(1)}
                    documentPosition={previewDocumentIndex >= 0 ? previewDocumentIndex + 1 : 1}
                    documentCount={displayedDocuments.length}
                    category={previewDoc?.category}
                    country={previewDoc ? countryLabel(previewDoc) : undefined}
                    year={previewDoc?.year}
                    summary={previewDoc?.summary}
                />
            </div>
        </section>
    )
}
