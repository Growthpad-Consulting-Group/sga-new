import { Icon } from '@iconify/react'

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  /** First item number on the current page (1-based) */
  start: number
  /** Last item number on the current page */
  end: number
  /** Total number of items across all pages */
  total: number
  /** Noun for the summary line, e.g. "results" or "certifications" */
  itemLabel: string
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

const navButtonBase =
  'px-3 py-1.5 xl:px-4 xl:py-2 rounded-full border transition-colors flex items-center gap-2 text-xs xl:text-sm font-medium uppercase'

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  start,
  end,
  total,
  itemLabel,
}: PaginationProps): React.JSX.Element {
  const isFirst = currentPage === 1
  const isLast = currentPage === totalPages

  return (
    <nav aria-label="Pagination" className="flex flex-col items-center justify-center gap-4">
      <div className="flex max-w-full flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={isFirst}
          aria-label="Previous page"
          className={`${navButtonBase} ${isFirst
            ? 'opacity-50 cursor-not-allowed text-gray-400 border-gray-300'
            : 'border-dark-charcoal text-dark-charcoal hover:border-primary-orange hover:text-primary-orange'
            }`}
        >
          <Icon icon="mdi:chevron-left" className="w-5 h-5" />
          Previous
        </button>

        {/* Phones: compact summary instead of numbers */}
        <span className="text-sm font-medium text-dark-charcoal sm:hidden">
          Page {currentPage} of {totalPages}
        </span>

        {/* Tablets and up: page numbers */}
        <div className="hidden max-w-full flex-wrap items-center justify-center gap-2 sm:flex">
          {pageWindow(currentPage, totalPages).map((item, i) =>
            item === '…' ? (
              <span key={`gap-${i}`} className="px-1 text-dark-charcoal/60">…</span>
            ) : (
              <button
                type="button"
                key={item}
                onClick={() => onPageChange(item)}
                aria-current={currentPage === item ? 'page' : undefined}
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
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={isLast}
          aria-label="Next page"
          className={`${navButtonBase} ${isLast
            ? 'opacity-50 cursor-not-allowed text-gray-400 border-gray-300'
            : 'border-dark-charcoal text-dark-charcoal hover:border-primary-orange hover:text-primary-orange'
            }`}
        >
          Next
          <Icon icon="mdi:chevron-right" className="w-5 h-5" />
        </button>
      </div>

      <p className="text-sm text-gray-600">
        Showing {start} - {end} of {total} {itemLabel}
      </p>
    </nav>
  )
}
