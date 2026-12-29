// Passes the result of a successful form submission to the /thank-you page.
// Stored in sessionStorage (this tab only) so the reference never goes in the URL.

export type SubmissionConfirmation = {
  title: string
  message: string
  reference?: string
}

const KEY = 'sga-submission-confirmation'

export function storeSubmissionConfirmation(confirmation: SubmissionConfirmation): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(confirmation))
  } catch {
    // Storage can be blocked (private mode); the thank-you page then shows a generic message.
  }
}

export function readSubmissionConfirmation(): SubmissionConfirmation | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as SubmissionConfirmation) : null
  } catch {
    return null
  }
}
