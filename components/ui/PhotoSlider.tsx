'use client'

import Image from 'next/image'
import { Icon } from '@iconify/react'
import { useInfiniteCarousel } from '@/components/ui/Carousel'

interface PhotoSliderProps {
  /** One or more photo paths; with a single photo there are no arrows or dots */
  photos: string[]
  alt: string
  /** Image sizes hint for next/image */
  sizes: string
  /** Classes for the outer wrapper */
  className?: string
  /** Classes for the photo frame, e.g. its shape and size */
  photoClassName?: string
  /** Show the previous and next arrows beside the photo (dots always show when there are several photos) */
  showArrows?: boolean
  /** Draw the dots over the bottom of the photo instead of below it */
  dotsOverlay?: boolean
  /** Load the first photo eagerly (use for the hero) */
  priority?: boolean
}

const arrowClass =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-dark-charcoal text-dark-charcoal transition-colors hover:border-primary-orange hover:text-primary-orange disabled:opacity-40'

/**
 * Reusable photo slider: the photo sits between previous and next arrows, with dots below.
 * Uses the same sliding carousel as the rest of the site (6 second autoplay, paused by the caller if needed).
 */
export default function PhotoSlider({
  photos,
  alt,
  sizes,
  className = '',
  photoClassName = '',
  priority = false,
  showArrows = true,
  dotsOverlay = false,
}: PhotoSliderProps): React.JSX.Element | null {
  const carousel = useInfiniteCarousel(photos.length, 1, 6000)
  if (photos.length === 0) return null

  const isSlider = photos.length > 1
  // The first photo is repeated at the end so the loop looks continuous
  const looped = isSlider ? [...photos, photos[0]] : photos

  const dots = isSlider ? (
    <div className={dotsOverlay ? 'absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-2' : 'mt-4 flex shrink-0 items-center justify-center gap-2 md:mt-6'}>
      {photos.map((_, i) => {
        const active = carousel.currentIndex % photos.length === i
        const tone = dotsOverlay
          ? (active ? 'bg-white w-8 h-2' : 'bg-white/50 w-2 h-2')
          : (active ? 'bg-primary-orange w-8 h-2' : 'bg-dark-charcoal/30 w-2 h-2')
        return (
          <button
            key={i}
            type="button"
            onClick={() => carousel.goTo(i)}
            className={`rounded-full transition-all duration-300 ${tone}`}
            aria-label={`Show photo ${i + 1}`}
          />
        )
      })}
    </div>
  ) : null

  return (
    <div className={`flex w-full flex-col ${className}`}>
      <div className="flex min-h-0 flex-1 items-center gap-3">
        {isSlider && showArrows && (
          <button type="button" onClick={carousel.previous} disabled={!carousel.canMove} aria-label="Previous photo" className={arrowClass}>
            <Icon icon="solar:arrow-left-bold" width={18} />
          </button>
        )}

        <div className={`relative min-w-0 flex-1 overflow-hidden ${photoClassName}`}>
          {dotsOverlay && dots}
          <div className="absolute inset-0 flex" style={carousel.trackStyle} onTransitionEnd={carousel.handleTransitionEnd}>
            {looped.map((photo, index) => (
              <div key={index} className="relative h-full w-full shrink-0" aria-hidden={index >= photos.length || undefined}>
                <Image
                  src={photo}
                  alt={alt}
                  fill
                  className="object-cover"
                  priority={priority && index === 0}
                  sizes={sizes}
                />
              </div>
            ))}
          </div>
        </div>

        {isSlider && showArrows && (
          <button type="button" onClick={carousel.next} disabled={!carousel.canMove} aria-label="Next photo" className={arrowClass}>
            <Icon icon="solar:arrow-right-bold" width={18} />
          </button>
        )}
      </div>

      {!dotsOverlay && dots}
    </div>
  )
}
