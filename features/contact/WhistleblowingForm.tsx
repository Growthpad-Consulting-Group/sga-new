'use client'

import { useState } from 'react'
import { isValidEmail } from '@/lib/validation'
import { compact, honeypotValue, isValidApiPhone, postMultipart, toApiPhone } from '@/lib/sgaApi'
import { CAPTCHA_LOAD_ERROR, useRecaptcha } from '@/lib/useRecaptcha'
import Honeypot from '@/components/forms/Honeypot'
import { motion } from 'framer-motion'
import { Icon } from '@iconify/react'
import Button from '@/components/ui/Button'

const concernCategories = [
  'Corruption',
  'Fraud',
  'Ethics Violation',
  'Retaliation',
  'Policy Breach',
  'Other',
]

const MAX_FILES = 3
const MAX_FILE_BYTES = 5 * 1024 * 1024
const EVIDENCE_TYPES = /\.(pdf|docx?|jpe?g|png)$/i

const inputClass = 'w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-dark-charcoal focus:outline-hidden focus:border-primary-orange'

export default function WhistleblowingForm(): React.JSX.Element {
  const [isAnonymous, setIsAnonymous] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [reference, setReference] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [incidentDate, setIncidentDate] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState('')
  const [consent, setConsent] = useState(false)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const captcha = useRecaptcha(!submitted)

  // Optional, but if something is typed it must be valid
  const emailInvalid = email !== '' && !isValidEmail(email)
  const phoneInvalid = phone !== '' && !isValidApiPhone(phone)

  const handleFiles = (list: FileList | null) => {
    if (!list) return
    const picked = Array.from(list)
    if (files.length + picked.length > MAX_FILES) {
      setFileError(`You can attach up to ${MAX_FILES} files`)
      return
    }
    const bad = picked.find((f) => f.size > MAX_FILE_BYTES || !EVIDENCE_TYPES.test(f.name))
    if (bad) {
      setFileError(bad.size > MAX_FILE_BYTES
        ? `${bad.name} is larger than 5MB`
        : `${bad.name} must be a PDF, DOC, DOCX, JPG, JPEG or PNG`)
      return
    }
    setFileError('')
    setFiles((prev) => [...prev, ...picked])
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSubmitting) return

    if (!category || !description || !consent || emailInvalid || phoneInvalid) {
      return
    }

    if (captcha.loadError) {
      setSubmitError(CAPTCHA_LOAD_ERROR)
      return
    }
    const token = captcha.getToken()
    if (captcha.enabled && !token) {
      setSubmitError('Please tick the "I\'m not a robot" box first.')
      return
    }

    // Identity fields are only sent when the reporter chose not to be anonymous.
    // The API discards them for anonymous reports anyway.
    const fields = compact({
      category,
      description,
      anonymous: isAnonymous ? 'true' : 'false',
      location,
      incidentDate,
      ...(isAnonymous ? {} : { fullName, phone: phone ? toApiPhone(phone) : '', email }),
    })

    const data = new FormData()
    Object.entries(fields).forEach(([name, value]) => data.append(name, String(value)))
    files.forEach((file) => data.append('documents', file))
    data.append('captchaToken', token)
    data.append('website', honeypotValue(e.currentTarget))

    setIsSubmitting(true)
    setSubmitError('')
    const result = await postMultipart('/whistleblowing', data)
    setIsSubmitting(false)

    if (!result.ok) {
      captcha.reset()
      setSubmitError(result.fieldErrors.length ? result.fieldErrors.map((f) => f.message).join(' ') : result.message)
      return
    }

    setReference(result.reference)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 md:p-12 text-center">
        <Icon icon="mdi:shield-check" className="w-16 h-16 text-primary-orange mx-auto mb-4" />
        <h3 className="text-xl md:text-2xl font-bold text-dark-charcoal mb-2">Report Submitted</h3>
        <p className="text-gray-700 max-w-xl mx-auto">
          Thank you for speaking up. Your report has been received and will be reviewed in accordance with our whistleblowing policy.
        </p>
        {reference && (
          <p className="text-gray-700 max-w-xl mx-auto mt-6">
            Please keep this reference to follow up on your report: <strong>{reference}</strong>
          </p>
        )}
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="bg-gray-100 border border-gray-200 rounded-2xl p-6 md:p-10"
    >
      <h3 className="text-xl md:text-2xl font-bold text-dark-charcoal mb-2">Report a Concern or Feedback</h3>
      <p className="text-sm md:text-base text-gray-700 leading-relaxed mb-8">
        You can reach out to us via our Toll-Free Number -{' '}
        <a href="tel:0800723910" className="text-primary-orange font-semibold hover:underline">
          0800 723910
        </a>
      </p>

      <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
        {/* Anonymous Toggle */}
        <div>
          <label className="block text-sm font-semibold text-dark-charcoal mb-3">
            Would you like to remain anonymous? <span className="text-primary-orange">*</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setIsAnonymous(true)}
              className={`w-full sm:w-auto px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${isAnonymous
                ? 'bg-primary-orange text-white'
                : 'bg-white text-dark-charcoal border border-gray-300 hover:border-primary-orange'
                }`}
            >
              Yes, keep me anonymous
            </button>
            <button
              type="button"
              onClick={() => setIsAnonymous(false)}
              className={`w-full sm:w-auto px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${!isAnonymous
                ? 'bg-primary-orange text-white'
                : 'bg-white text-dark-charcoal border border-gray-300 hover:border-primary-orange'
                }`}
            >
              No, I'll share my details
            </button>
          </div>
        </div>

        {/* Nature of Concern */}
        <div>
          <label htmlFor="category" className="block text-sm font-semibold text-dark-charcoal mb-2">
            Nature of Concern <span className="text-primary-orange">*</span>
          </label>
          <select
            id="category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-dark-charcoal focus:outline-hidden focus:border-primary-orange"
          >
            <option value="">Select a category</option>
            {concernCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-semibold text-dark-charcoal mb-2">
            Describe the concern <span className="text-primary-orange">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={6}
            maxLength={5000}
            placeholder="Please provide as much detail as possible, including dates, people involved, and any supporting information."
            className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-dark-charcoal focus:outline-hidden focus:border-primary-orange resize-none"
          />
        </div>

        {/* Optional Details */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="location" className="block text-sm font-semibold text-dark-charcoal mb-2">
              Location / Country <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              autoComplete="off"
              maxLength={255}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Kenya, Nairobi Branch"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="incident-date" className="block text-sm font-semibold text-dark-charcoal mb-2">
              Date of Incident <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              id="incident-date"
              name="incidentDate"
              type="date"
              autoComplete="off"
              max={new Date().toISOString().slice(0, 10)}
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="evidence" className="block text-sm font-semibold text-dark-charcoal mb-2">
            Supporting Evidence <span className="text-gray-400 font-normal">(optional, up to 3 files, 5MB each)</span>
          </label>
          <input
            id="evidence"
            name="documents"
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            onChange={(e) => { handleFiles(e.target.files); e.target.value = '' }}
            className="w-full text-sm text-gray-700 file:mr-4 file:py-2.5 file:px-6 file:rounded-full file:border-0 file:bg-primary-orange file:text-white file:font-semibold file:text-sm file:uppercase hover:file:bg-primary-orange/90 cursor-pointer"
          />
          {files.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-gray-700">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center gap-3">
                  <span className="truncate">{f.name}</span>
                  <button type="button" onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))} className="text-primary-orange hover:underline">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          {fileError && <p className="mt-1 text-sm text-red-600">{fileError}</p>}
        </div>

        {/* Identity fields — only shown when not anonymous */}
        {!isAnonymous && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
            className="space-y-6 overflow-hidden"
          >
            <div className="border-t border-gray-300 pt-6">
              <p className="text-sm text-gray-600 mb-4">
                Sharing your details is optional and only used if you'd like us to follow up with you directly.
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-dark-charcoal mb-2">
                    Full Name <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="name"
                    name="fullName"
                    type="text"
                    autoComplete="off"
                    maxLength={150}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-dark-charcoal mb-2">
                    Phone <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="off"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={phoneInvalid}
                    className={inputClass}
                  />
                  {phoneInvalid && (
                    <p className="mt-1 text-sm text-red-600">Enter 7 to 15 digits, with an optional leading +</p>
                  )}
                </div>
              </div>
              <div className="mt-6">
                <label htmlFor="email" className="block text-sm font-semibold text-dark-charcoal mb-2">
                  Email <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={emailInvalid}
                  className={inputClass}
                />
                {emailInvalid && (
                  <p className="mt-1 text-sm text-red-600">Please enter a valid email address, for example name@example.com</p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* reCAPTCHA sends the visitor's IP address to Google, so say so before they fill in the form */}
        <p className="text-xs text-gray-600">
          This form uses Google reCAPTCHA, which sends your IP address to Google to check you are not a robot.
        </p>
        <div ref={captcha.containerRef} />
        <Honeypot />

        {/* Consent */}
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            className="mt-1 w-5 h-5 accent-primary-orange shrink-0"
          />
          <span className="text-sm text-gray-700">
            I confirm that this report is made in good faith and to the best of my knowledge is accurate.
          </span>
        </label>

        {submitError && <p className="text-red-600 text-sm" role="alert">{submitError}</p>}

        <Button type="submit" variant="solid" size="small" arrow={false} disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Report'}
        </Button>
      </form>
    </motion.div>
  )
}
