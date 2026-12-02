import countries from '@/data/countries.json'

// Email: something@something.something, no spaces
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const isValidEmail = (value: string): boolean => EMAIL_PATTERN.test(value.trim())

// Phone numbers: digits, spaces, dashes and brackets, with an optional leading +
export const sanitizePhone = (value: string): string => {
  const cleaned = value.replace(/[^\d+\s()-]/g, '')
  return cleaned.startsWith('+') ? '+' + cleaned.slice(1).replace(/\+/g, '') : cleaned.replace(/\+/g, '')
}

// Every calling code in the country list
const allDialCodes: string[] = countries.map((c) => c.dialCode).filter((code): code is string => Boolean(code))

// Fill the calling code in when a country is picked and the phone field is empty or holds only a code
export const phoneWithDialCode = (country: string, phone: string): string => {
  const dialCode = countries.find((c) => c.name === country)?.dialCode
  const phoneIsDialCodeOnly = phone.trim() === '' || allDialCodes.includes(phone.trim())
  return dialCode && phoneIsDialCodeOnly ? dialCode : phone
}
