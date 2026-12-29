'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Icon } from '@iconify/react'
import Button from '@/components/ui/Button'
import CountrySearchSelect from '@/components/ui/CountrySearchSelect'
import { isValidEmail, sanitizePhone, phoneWithDialCode } from '@/lib/validation'
import { compact, honeypotValue, isValidApiPhone, postMultipart, toApiPhone } from '@/lib/sgaApi'
import { CAPTCHA_LOAD_ERROR, useRecaptcha } from '@/lib/useRecaptcha'
import Honeypot from '@/components/forms/Honeypot'
import { storeSubmissionConfirmation } from '@/lib/submissionConfirmation'

const MAX_FILE_BYTES = 5 * 1024 * 1024
const CV_TYPES = /\.(pdf|docx?)$/i

interface JobApplicationModalProps {
  isOpen: boolean
  onClose: () => void
  job: any // Or more specific if known, but any fixes the immediate build error
}

export default function JobApplicationModal({ isOpen, onClose, job }: JobApplicationModalProps) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    country: '',
    cvFile: null as File | null,
    coverLetter: '',
    agreeToPrivacy: false,
  })

  const [fileError, setFileError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const router = useRouter()
  const captcha = useRecaptcha(isOpen)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > MAX_FILE_BYTES) {
        setFileError('File size must be 5MB or smaller')
        setFormData(prev => ({ ...prev, cvFile: null }))
        return
      }
      if (!CV_TYPES.test(file.name)) {
        setFileError('Please upload a PDF, DOC or DOCX file')
        setFormData(prev => ({ ...prev, cvFile: null }))
        return
      }
      setFileError('')
      setFormData(prev => ({
        ...prev,
        cvFile: file
      }))
    }
  }

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      agreeToPrivacy: e.target.checked
    }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSubmitting) return

    if (!formData.fullName || !isValidEmail(formData.email) || !isValidApiPhone(formData.phone) || !formData.country || !formData.cvFile || !formData.agreeToPrivacy) {
      setSubmitError('Please fill in all required fields.')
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

    // The vacancy slug identifies the job; the API stores it exactly as sent.
    const fields = compact({
      fullName: formData.fullName,
      email: formData.email,
      phone: toApiPhone(formData.phone),
      country: formData.country,
      jobReference: job?.slug,
      jobTitle: job?.title,
      coverNote: formData.coverLetter,
    })

    const data = new FormData()
    Object.entries(fields).forEach(([name, value]) => data.append(name, String(value)))
    data.append('cv', formData.cvFile)
    data.append('consent', 'true')
    data.append('captchaToken', token)
    data.append('website', honeypotValue(e.currentTarget))

    setIsSubmitting(true)
    setSubmitError('')
    const result = await postMultipart('/job-applications', data)
    setIsSubmitting(false)

    if (!result.ok) {
      captcha.reset()
      setSubmitError(result.fieldErrors.length ? result.fieldErrors.map((f) => f.message).join(' ') : result.message)
      return
    }

    storeSubmissionConfirmation({
      title: 'Application received',
      message: `Thank you for applying to ${job?.title || 'this position'}. We will be in touch.`,
      reference: result.reference,
    })
    onClose()
    router.push('/thank-you')
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      country: '',
      cvFile: null,
      coverLetter: '',
      agreeToPrivacy: false,
    })
    setFileError('')
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        country: '',
        cvFile: null,
        coverLetter: '',
        agreeToPrivacy: false,
      })
      setFileError('')
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="bg-white p-6 md:p-8 border-b border-gray-200">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wide text-primary-orange mb-1">
                      Apply for position
                    </p>
                    {job && (
                      <>
                        <h2 className="text-2xl md:text-3xl font-bold text-dark-charcoal mb-1">
                          {job.title}
                        </h2>
                        <p className="text-gray-600 text-sm">
                          {job.location} • {job.jobtype}
                        </p>
                      </>
                    )}
                  </div>
                  {/* Close Button */}
                  <button
                    onClick={handleClose}
                    disabled={isSubmitting}
                    className="text-dark-charcoal hover:text-primary-orange transition-colors z-10"
                    aria-label="Close modal"
                  >
                    <Icon icon="mdi:close" className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="space-y-5">
                  {/* Personal Information */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="fullName" className="block text-sm font-semibold text-dark-charcoal mb-2">
                        Full Name <span className="text-primary-orange">*</span>
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-hidden focus:border-primary-orange"
                        placeholder="John Doe"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-semibold text-dark-charcoal mb-2">
                        Email Address <span className="text-primary-orange">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-hidden focus:border-primary-orange"
                        placeholder="john.doe@example.com"
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-semibold text-dark-charcoal mb-2">
                        Phone Number <span className="text-primary-orange">*</span>
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: sanitizePhone(e.target.value) }))}
                        inputMode="tel"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-hidden focus:border-primary-orange"
                        placeholder="Enter your phone number"
                      />
                    </div>

                    <div>
                      <label htmlFor="country" className="block text-sm font-semibold text-dark-charcoal mb-2">
                        Country <span className="text-primary-orange">*</span>
                      </label>
                      <CountrySearchSelect
                        id="country"
                        value={formData.country}
                        onChange={(country) => setFormData(prev => ({ ...prev, country, phone: phoneWithDialCode(country, prev.phone) }))}
                      />
                    </div>
                  </div>

                  {/* CV Upload */}
                  <div>
                    <label htmlFor="cvFile" className="block text-sm font-semibold text-dark-charcoal mb-2">
                      Upload CV/Resume (PDF) <span className="text-primary-orange">*</span>
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary-orange transition-colors">
                      <input
                        type="file"
                        id="cvFile"
                        name="cvFile"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileChange}
                        required
                        className="hidden"
                      />
                      <label
                        htmlFor="cvFile"
                        className="cursor-pointer flex flex-col items-center gap-2"
                      >
                        <Icon icon="mdi:file-upload" className="w-8 h-8 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {formData.cvFile ? formData.cvFile.name : 'Click to upload or drag and drop'}
                        </span>
                        <span className="text-xs text-gray-500">PDF, DOC or DOCX, max 5MB</span>
                      </label>
                    </div>
                    {fileError && (
                      <p className="text-red-500 text-sm mt-2">{fileError}</p>
                    )}
                  </div>

                  {/* Cover Letter */}
                  <div>
                    <label htmlFor="coverLetter" className="block text-sm font-semibold text-dark-charcoal mb-2">
                      Cover Letter (Optional)
                    </label>
                    <textarea
                      id="coverLetter"
                      name="coverLetter"
                      value={formData.coverLetter}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-hidden focus:border-primary-orange"
                      placeholder="Tell us why you're interested in this position..."
                    />
                  </div>

                  {/* Privacy Agreement */}
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="agreeToPrivacy"
                      name="agreeToPrivacy"
                      checked={formData.agreeToPrivacy}
                      onChange={handleCheckboxChange}
                      required
                      className="mt-1 w-4 h-4 text-primary-orange border-gray-300 rounded-sm focus:ring-primary-orange"
                    />
                    <label htmlFor="agreeToPrivacy" className="text-sm text-gray-700">
                      I agree to the privacy policy and consent to my data being used for recruitment. <span className="text-primary-orange">*</span>
                    </label>
                  </div>
                </div>

                <div ref={captcha.containerRef} className="mt-6" />
                {submitError && <p className="text-red-600 text-sm mt-4" role="alert">{submitError}</p>}
                <Honeypot />

                {/* Submit Button */}
                <div className="flex flex-col sm:flex-row gap-4 justify-end mt-8 pt-6 border-t border-gray-200">
                  <Button variant="light" size="small" arrow={false} onClick={handleClose} disabled={isSubmitting}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="solid" size="small" arrow={false} icon="mdi:send-outline" disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit application'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

