const longDateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

// Site-wide date format: day, month, year, e.g. 17 December 2026
export function formatLongDate(date: string | Date): string {
  return longDateFormatter.format(typeof date === 'string' ? new Date(date) : date)
}
