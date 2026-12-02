import { Icon } from '@iconify/react'
import { Link } from 'next-view-transitions'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbSchema } from '@/lib/structuredData'

export interface BreadcrumbItem {
  label: string
  /** Leave out for the current page */
  href?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  className?: string
}

/** Trail of links showing where the visitor is, e.g. Home / Services / Corporate / Guarding Services */
export default function Breadcrumb({ items, className = '' }: BreadcrumbProps): React.JSX.Element {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <JsonLd data={breadcrumbSchema(items)} />
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-600">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              {item.href && !isLast ? (
                <Link href={item.href} className="transition-colors hover:text-primary-orange">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className="font-semibold text-dark-charcoal">
                  {item.label}
                </span>
              )}
              {!isLast && <Icon icon="mdi:chevron-right" className="h-4 w-4 text-gray-400" aria-hidden="true" />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
