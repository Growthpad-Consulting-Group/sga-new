// Client for the SGA Website API (see SGA-Website-API-Guide v1.5).
// The browser key is public by design; the base URL and key come from env so SGA can change them.

// No fallback URL: if these are missing, forms stop instead of sending to another environment.
const BASE_URL = process.env.NEXT_PUBLIC_SGA_API_BASE_URL || ''
const API_KEY = process.env.NEXT_PUBLIC_SGA_API_KEY || ''
const API = `${BASE_URL}/api/v1`
const API_CONFIGURED = Boolean(BASE_URL && API_KEY)

if (!API_CONFIGURED) {
  console.error('SGA Website API is not configured: set NEXT_PUBLIC_SGA_API_BASE_URL and NEXT_PUBLIC_SGA_API_KEY.')
}

const NOT_CONFIGURED_MESSAGE = 'This form is temporarily unavailable. Please try again later.'

export interface ApiFieldError {
  field: string
  message: string
}

export type SubmitResult =
  | { ok: true; reference: string; message: string }
  | { ok: false; error: string; message: string; fieldErrors: ApiFieldError[]; retryAfter?: number }

const GENERAL_FAILURE = 'Something went wrong. Please try again.'

// Phone numbers: the API takes 7 to 15 digits with an optional leading +, and no spaces or dashes.
export const toApiPhone = (value: string): string => {
  const trimmed = value.trim()
  const digits = trimmed.replace(/[^\d]/g, '')
  return (trimmed.startsWith('+') ? '+' : '') + digits
}

export const isValidApiPhone = (value: string): boolean => /^\+?\d{7,15}$/.test(toApiPhone(value))

// Empty text counts as not given: omit it rather than sending "".
export const compact = <T extends Record<string, unknown>>(values: T): Partial<T> => {
  const out: Partial<T> = {}
  for (const key of Object.keys(values) as (keyof T)[]) {
    const v = values[key]
    if (typeof v === 'string') {
      const t = v.trim()
      if (t !== '') out[key] = t as T[keyof T]
    } else if (v !== undefined && v !== null) {
      out[key] = v
    }
  }
  return out
}

async function send(path: string, init: RequestInit): Promise<SubmitResult> {
  if (!API_CONFIGURED) {
    return { ok: false, error: 'NOT_CONFIGURED', message: NOT_CONFIGURED_MESSAGE, fieldErrors: [] }
  }

  let response: Response
  try {
    response = await fetch(`${API}${path}`, {
      ...init,
      headers: { 'X-API-Key': API_KEY, ...(init.headers as Record<string, string> | undefined) },
    })
  } catch {
    return { ok: false, error: 'NETWORK', message: GENERAL_FAILURE, fieldErrors: [] }
  }

  const body = await response.json().catch(() => null)

  if (response.status === 201 || response.status === 200) {
    return {
      ok: true,
      reference: body?.reference ?? '',
      message: body?.message ?? 'Thank you. Your submission has been received.',
    }
  }

  const retryAfter = Number(response.headers.get('Retry-After')) || undefined
  return {
    ok: false,
    error: body?.error ?? 'UNKNOWN',
    message: body?.message ?? GENERAL_FAILURE,
    fieldErrors: Array.isArray(body?.errors) ? body.errors : [],
    retryAfter,
  }
}

// JSON form (enquiries, callbacks, CTA).
export function postJson(path: string, data: Record<string, unknown>): Promise<SubmitResult> {
  return send(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
  })
}

// Multipart form (CV, job application, whistleblowing). Do not set Content-Type: the browser adds the boundary.
export function postMultipart(path: string, data: FormData): Promise<SubmitResult> {
  return send(path, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
}

export interface CaptchaConfig {
  provider: 'recaptcha-v2' | 'none' | string
  siteKey: string | null
}

// Which CAPTCHA to show, and its site key. Read once when a page with a form loads.
export async function getCaptchaConfig(): Promise<CaptchaConfig | null> {
  if (!API_CONFIGURED) return null
  try {
    const response = await fetch(`${API}/captcha`, { headers: { 'X-API-Key': API_KEY } })
    if (!response.ok) return null
    return (await response.json()) as CaptchaConfig
  } catch {
    return null
  }
}

// Value of the honeypot field in a form. It must be sent even when empty.
export const honeypotValue = (form: HTMLFormElement): string =>
  (form.elements.namedItem('website') as HTMLInputElement | null)?.value ?? ''
