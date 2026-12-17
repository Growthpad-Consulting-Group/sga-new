'use client'

import { useEffect } from 'react'
import { set, useFormValue, type SlugInputProps } from 'sanity'

// Turns a job title into a URL slug, e.g. "Security Guard (Night)" -> "security-guard-night"
export function slugifyTitle(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
}

// URL slug for job postings: fills itself from the title while the slug is empty.
// Once a slug exists it is left alone, so live job URLs do not change when a title is edited.
export default function JobSlugInput(props: SlugInputProps) {
  const title = useFormValue(['title']) as string | undefined
  const current = props.value?.current
  const onChange = props.onChange

  useEffect(() => {
    if (current || !title) return
    const generated = slugifyTitle(title)
    if (generated) onChange(set({ _type: 'slug', current: generated }))
  }, [title, current, onChange])

  return props.renderDefault(props)
}
