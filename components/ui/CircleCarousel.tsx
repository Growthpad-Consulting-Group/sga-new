'use client'

import type { ReactNode } from 'react'
import CircleCard from '@/components/ui/CircleCard'
import ItemCarousel from '@/components/ui/ItemCarousel'

export interface CircleCarouselItem {
  key: string
  title: string
  description?: string
  imageUrl: string
  href?: string
  /** Optional call-to-action shown inside the circle (e.g. a "Learn more" button) */
  action?: ReactNode
}

interface CircleCarouselProps {
  title: string
  /** Optional paragraph shown under the title */
  description?: string
  items: CircleCarouselItem[]
  /** Milliseconds between automatic slides. Autoplay pauses while the pointer is over the carousel. */
  autoplay?: number
}

/**
 * Looping carousel of circle cards with a title row and arrows.
 * Used for "Our Products and Services" and "Industries We Serve" so both behave the same.
 */
export default function CircleCarousel({ title, description, items, autoplay }: CircleCarouselProps) {
  return (
    <ItemCarousel
      title={title}
      description={description}
      items={items}
      autoplay={autoplay}
      renderItem={(item, isClone) => (
        <CircleCard
          title={item.title}
          description={item.description}
          imageUrl={item.imageUrl}
          href={isClone ? undefined : item.href}
          withShadow={false}
          action={item.action}
        />
      )}
    />
  )
}
