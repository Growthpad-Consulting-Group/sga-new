'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CarouselArrows, useInfiniteCarousel } from '@/components/ui/Carousel'

export interface CarouselItemBase {
  key: string
  /** Used for the dot labels */
  title: string
}

/** Show dots only up to this many items */
const MAX_DOTS = 6

interface ItemCarouselProps<T extends CarouselItemBase> {
  title: string
  /** Optional paragraph shown under the title */
  description?: string
  items: T[]
  /** Draws one item. isClone is true for the repeated copies used to loop; leave links off those. */
  renderItem: (item: T, isClone: boolean) => ReactNode
  /** Milliseconds between automatic slides. Autoplay pauses while the pointer is over the carousel. */
  autoplay?: number
  /** Pull the first and last cards out to the container edges, so they line up with the title row */
  alignEdges?: boolean
}

/**
 * Shared carousel mechanics: a title row with arrows, an infinite loop, autoplay that pauses on hover,
 * drag or swipe, 3 items per row (1 on mobile), and dots for short lists.
 * The card design is passed in with renderItem, so each carousel keeps its own look.
 */
export default function ItemCarousel<T extends CarouselItemBase>({
  title,
  description,
  items,
  renderItem,
  autoplay = 6000,
  alignEdges = false,
}: ItemCarouselProps<T>): React.JSX.Element {
  const [itemsPerPage, setItemsPerPage] = useState(3)
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth
      setItemsPerPage(width < 768 ? 1 : width < 1280 ? 2 : 3)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const carousel = useInfiniteCarousel(items.length, itemsPerPage, isHovered ? 0 : autoplay)

  // Drag (mouse) or swipe (touch) left/right to change page
  const dragStartX = useRef<number | null>(null)
  const didDrag = useRef(false)

  const finishDrag = (clientX: number) => {
    if (dragStartX.current === null) return
    const dx = clientX - dragStartX.current
    dragStartX.current = null
    if (dx < -40) carousel.next()
    else if (dx > 40) carousel.previous()
  }

  // Repeat the first page at the end so the loop looks continuous
  const loopedItems = [...items, ...items.slice(0, Math.min(itemsPerPage, items.length))]

  return (
    <>
      <div className="mb-12">
        <div className="space-y-3">
          <div className="flex items-center justify-between section-title-container w-full pb-1!">
            <h3 className="section-title text-2xl md:text-3xl lg:text-4xl font-bold text-primary-orange">
              {title}
            </h3>
            <CarouselArrows
              onPrev={carousel.previous}
              onNext={carousel.next}
              canGoPrev={carousel.canMove}
              canGoNext={carousel.canMove}
              className="mb-1"
            />
          </div>
          {description && (
            <p className="text-sm md:text-base text-dark-charcoal">{description}</p>
          )}
        </div>
      </div>

      <div
        className={`relative overflow-hidden py-8 -my-6 select-none cursor-grab active:cursor-grabbing touch-pan-y ${alignEdges ? '-mx-4 md:-mx-6' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false)
          dragStartX.current = null
        }}
        onPointerDown={(e) => {
          dragStartX.current = e.clientX
          didDrag.current = false
        }}
        onPointerMove={(e) => {
          if (dragStartX.current !== null && Math.abs(e.clientX - dragStartX.current) > 5) {
            didDrag.current = true
          }
        }}
        onPointerUp={(e) => finishDrag(e.clientX)}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          // Don't follow a link at the end of a drag
          if (didDrag.current) {
            e.preventDefault()
            e.stopPropagation()
            didDrag.current = false
          }
        }}
      >
        <div
          className="flex w-full"
          style={carousel.trackStyle}
          onTransitionEnd={carousel.handleTransitionEnd}
        >
          {loopedItems.map((item, index) => {
            const isClone = index >= items.length

            return (
              <div
                key={`${item.key}-${index}`}
                className="flex shrink-0 justify-center px-4 md:px-6"
                style={{ width: `${100 / itemsPerPage}%` }}
                aria-hidden={isClone || undefined}
              >
                {renderItem(item, isClone)}
              </div>
            )
          })}
        </div>
      </div>

      {/* One dot per item; the active dot follows the loop. Hidden for long lists, where dots clutter the page */}
      {carousel.canMove && items.length <= MAX_DOTS && (
        <div className="flex justify-center items-center gap-2 mt-8">
          {items.map((item, index) => (
            <button
              key={item.key}
              type="button"
              onClick={() => carousel.goTo(index)}
              className={`rounded-full transition-all duration-300 ${carousel.currentIndex % items.length === index
                  ? 'bg-primary-orange w-8 h-2'
                  : 'bg-dark-charcoal/30 w-2 h-2'
                }`}
              aria-label={`Show ${item.title}`}
            />
          ))}
        </div>
      )}
    </>
  )
}
