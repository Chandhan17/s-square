import { useState } from 'react'
import { addInquiry } from '../services/inquiryService'
import { clientConfig } from '../config/clientConfig'

const initialState = {
  name: '',
  phone: '',
  budget: '',
  message: '',
}

export default function InquiryForm({ property }) {
  const [formData, setFormData] = useState(initialState)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState('idle')

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus('idle')
    setIsSubmitting(true)

    try {
      await addInquiry({
        propertyId: property.id,
        propertyName: property.title,
        name: formData.name,
        phone: formData.phone,
        budget: formData.budget,
        message: formData.message,
      })

      const message = `
New Inquiry Received:

Property: ${property.title}
Name: ${formData.name}
Phone: ${formData.phone}
Budget: ${formData.budget}
`

      const whatsappUrl = `https://wa.me/${clientConfig.ownerPhone}?text=${encodeURIComponent(message)}`
      window.open(whatsappUrl, '_blank')

      setStatus('success')
      setFormData(initialState)
    } catch (error) {
      console.error('Unable to submit inquiry', error)
      setStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-card">
      <h2 className="font-display text-3xl text-black">Send Inquiry</h2>
      <p className="mt-2 text-sm text-slate-600">Our advisor will call you back shortly.</p>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <input
          required
          value={formData.name}
          onChange={(event) => handleChange('name', event.target.value)}
          placeholder="Your name"
          className="w-full rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none"
        />

        <input
          required
          value={formData.phone}
          onChange={(event) => handleChange('phone', event.target.value)}
          placeholder="Phone number"
          className="w-full rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none"
        />

        <input
          required
          value={formData.budget}
          onChange={(event) => handleChange('budget', event.target.value)}
          placeholder="Budget"
          className="w-full rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none"
        />

        <textarea
          rows={4}
          value={formData.message}
          onChange={(event) => handleChange('message', event.target.value)}
          placeholder="Message (optional)"
          className="w-full rounded-xl border border-black/20 px-4 py-3 text-sm focus:border-black focus:outline-none"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full border border-black bg-black px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:border-gold-600 hover:bg-gold-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Sending...' : 'Submit Inquiry'}
        </button>
      </form>

      {status === 'success' && (
        <p className="mt-4 text-sm font-medium text-emerald-700">Inquiry submitted successfully.</p>
      )}
      {status === 'error' && (
        <p className="mt-4 text-sm font-medium text-red-700">Something went wrong. Please try again.</p>
      )}
    </section>
  )
}
