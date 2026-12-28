'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { getCaptchaConfig } from './sgaApi'

// Minimal typing for Google's reCAPTCHA v2 checkbox API.
interface Grecaptcha {
  ready: (callback: () => void) => void
  render: (container: HTMLElement, options: { sitekey: string }) => number
  getResponse: (widgetId?: number) => string
  reset: (widgetId?: number) => void
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha
  }
}

export const CAPTCHA_LOAD_ERROR =
  "We couldn't load the security check. Please reload the page and try again."

let scriptPromise: Promise<void> | null = null

function loadRecaptchaScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.grecaptcha?.render) return Promise.resolve()
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://www.google.com/recaptcha/api.js?render=explicit'
      script.async = true
      script.defer = true
      // The grecaptcha object exists before its render function; wait until Google says it is ready.
      script.onload = () => {
        if (window.grecaptcha?.ready) window.grecaptcha.ready(() => resolve())
        else resolve()
      }
      script.onerror = () => {
        scriptPromise = null
        reject(new Error('reCAPTCHA failed to load'))
      }
      document.head.appendChild(script)
    })
  }
  return scriptPromise
}

/**
 * Shows the reCAPTCHA v2 checkbox in `containerRef` while `active` is true.
 * When SGA turns CAPTCHA off (provider "none"), no widget is shown and the token is empty.
 */
export function useRecaptcha(active: boolean) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<number | null>(null)
  const [enabled, setEnabled] = useState(false)
  // True when CAPTCHA should be shown but could not load. Forms must not submit in this state.
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    if (!active) return
    let cancelled = false
    setLoadError(false)

    ;(async () => {
      const config = await getCaptchaConfig()
      if (cancelled) return
      // SGA has turned CAPTCHA off: nothing to show, and no token is needed.
      if (config?.provider === 'none') return
      // Anything else (request failed, unknown provider, missing site key) is an error.
      if (!config || config.provider !== 'recaptcha-v2' || !config.siteKey) {
        setLoadError(true)
        return
      }
      await loadRecaptchaScript()
      if (cancelled) return
      if (!containerRef.current || !window.grecaptcha) {
        setLoadError(true)
        return
      }
      containerRef.current.innerHTML = ''
      widgetId.current = window.grecaptcha.render(containerRef.current, { sitekey: config.siteKey })
      setEnabled(true)
    })().catch(() => {
      if (!cancelled) setLoadError(true)
    })

    return () => {
      cancelled = true
      widgetId.current = null
      setEnabled(false)
      setLoadError(false)
    }
  }, [active])

  // Empty string when CAPTCHA is off or the visitor has not ticked the box.
  const getToken = useCallback((): string => {
    if (!enabled || !window.grecaptcha || widgetId.current === null) return ''
    return window.grecaptcha.getResponse(widgetId.current)
  }, [enabled])

  // Call after any failed submit: a token works once, and the visitor must tick again.
  const reset = useCallback(() => {
    if (enabled && window.grecaptcha && widgetId.current !== null) {
      window.grecaptcha.reset(widgetId.current)
    }
  }, [enabled])

  return { containerRef, enabled, loadError, getToken, reset }
}
